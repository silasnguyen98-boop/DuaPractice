#!/usr/bin/env python3
"""HTTPS clock fallback when NTP is unreachable. Requires two agreeing TLS sources.
Never steps time backwards; NTP remains enabled for normal clock discipline.
"""
import concurrent.futures
import email.utils
import json
import sys
import time
import urllib.request
import uuid

SOURCES = ('https://www.google.com/generate_204', 'https://www.cloudflare.com/', 'https://www.microsoft.com/')

def sample(url):
    start = time.monotonic()
    request = urllib.request.Request(url + '?clockcheck=' + uuid.uuid4().hex, method='HEAD', headers={'Cache-Control': 'no-cache, no-store', 'User-Agent': 'DUA-Clock-Sync/1.0'})
    # Disable ambient proxies; validate the source TLS certificate directly.
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    with opener.open(request, timeout=8) as response:
        remote = email.utils.parsedate_to_datetime(response.headers['Date']).timestamp()
        if int(response.headers.get('Age', '0')) > 1:
            raise ValueError('cached Date rejected')
    finish = time.monotonic()
    if finish - start > 3:
        raise ValueError('round trip too slow')
    return {'source': url, 'remote': remote + .5, 'at': (start + finish) / 2}

def main():
    samples, errors = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=len(SOURCES)) as executor:
        futures = {executor.submit(sample, url): url for url in SOURCES}
        for future in concurrent.futures.as_completed(futures):
            try:
                samples.append(future.result())
            except Exception as error:
                errors.append({'source': futures[future], 'error': str(error)})
    at = time.monotonic()
    for result in samples:
        result['estimate'] = result['remote'] + at - result['at']
    agreed = None
    for i, a in enumerate(samples):
        for b in samples[i + 1:]:
            if abs(a['estimate'] - b['estimate']) <= 2:
                agreed = (a, b)
                break
        if agreed:
            break
    if not agreed:
        print(json.dumps({'status': 'no-quorum', 'errors': errors}), flush=True)
        return 1
    target = sum(s['estimate'] for s in agreed) / 2
    offset = target - time.time()
    status = 'within-tolerance'
    if '--check' in sys.argv:
        status = 'check-only'
    elif offset > 2:
        time.clock_settime(time.CLOCK_REALTIME, target + time.monotonic() - at)
        status = 'corrected-forward'
    elif offset < -2:
        # Avoid replaying wall-clock slots, expirations, or interest intervals.
        status = 'backward-correction-requires-review'
    print(json.dumps({'status': status, 'offsetSeconds': round(offset, 3), 'sources': [s['source'] for s in agreed], 'utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'errors': errors}), flush=True)
    return int(status == 'backward-correction-requires-review')

if __name__ == '__main__':
    raise SystemExit(main())

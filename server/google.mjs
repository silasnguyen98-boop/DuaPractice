import * as oidc from 'openid-client'
export function createGoogleProvider({ clientId, clientSecret, configuration }) {
  let pending
  const getConfiguration = async () => {
    if (configuration) return configuration
    if (!pending) pending = oidc.discovery(new URL('https://accounts.google.com'), clientId, clientSecret, oidc.ClientSecretPost(clientSecret), { execute: [oidc.enableNonRepudiationChecks] }).catch(error => { pending = null; throw error })
    return pending
  }
  return {
    async authorize({ redirectUri, state, nonce, verifier }) {
      const config = await getConfiguration()
      return oidc.buildAuthorizationUrl(config, {
        redirect_uri: redirectUri, response_type: 'code', scope: 'openid email profile',
        state, nonce, code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
        code_challenge_method: 'S256', prompt: 'select_account',
      }).href
    },
    async callback(url, attempt) {
      const config = await getConfiguration()
      const tokens = await oidc.authorizationCodeGrant(config, url, {
        pkceCodeVerifier: attempt.verifier, expectedState: attempt.state,
        expectedNonce: attempt.nonce, idTokenExpected: true,
      })
      const claims = tokens.claims()
      if (!claims?.sub || !claims.email || claims.email_verified !== true) throw new Error('UNVERIFIED_GOOGLE_IDENTITY')
      return claims
    },
  }
}

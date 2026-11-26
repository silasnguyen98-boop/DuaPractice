import {feedbackRewardMessage} from '../server/feedback-reward-mail.mjs'
import {createSmtpTransport} from '../server/welcome-mail.mjs'
let transport
try {
 const message=feedbackRewardMessage('silasnguyen98@gmail.com',process.env.APP_ORIGIN)
 message.subject='[TEST] '+message.subject
 message.text='ĐÂY LÀ EMAIL TEST NỘI DUNG. Chưa cấp Plus hoặc gửi hàng loạt.\n\n'+message.text
 transport=createSmtpTransport()
 if(!transport)throw Error('SMTP_NOT_CONFIGURED')
 const result=await transport.sendMail(message)
 if(result.accepted?.length!==1||result.rejected?.length)throw Error('RECIPIENT_NOT_ACCEPTED')
 console.log(JSON.stringify({smtpAccepted:true,to:'silasnguyen98@gmail.com',messageId:result.messageId}))
}catch(error){console.error(JSON.stringify({error:'FEEDBACK_TEST_FAILED',code:error.code||error.message}));process.exitCode=1}
finally{transport?.close()}

import campaign from '../server/feedback-campaign.json'
export const feedbackCampaign={...campaign,totalDays:campaign.baseDays+campaign.bonusDays,path:'/community/feedback'}

import {knowledgeTopics} from './knowledgeTopics'
import {visualizationTopics,visualizationLessons} from './dataVisualizationLessons'
import {statisticsContent} from './statisticsContent'
const topics=[...knowledgeTopics.filter(topic=>topic.id.startsWith('statistics-')),...visualizationTopics]
export const statisticsEditableLessons=topics.map(topic=>{
 const viz=visualizationLessons[visualizationTopics.findIndex(item=>item.id===topic.id)]
 const reading=viz?{sections:[{title:'Đọc biểu đồ',text:viz.concept},{title:'Thử thay đổi cách nhìn',text:viz.practice}],formulas:[],worked:{title:'Từ hình vẽ đến kết luận',steps:[viz.question,viz.practice],conclusion:viz.note},exercise:viz.exercise,answer:viz.answer,source:{title:'Tài liệu · Các dạng biểu đồ trong Matplotlib',url:'https://matplotlib.org/stable/plot_types/index.html'}}:statisticsContent[topic.id]
 return {...topic,reading}
})

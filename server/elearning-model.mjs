export function previewElearningCourse(course) {
  return {
    ...course,
    resources: [],
    modules: course.modules.map(module => ({
      ...module,
      description: '',
      lessons: module.lessons.map(lesson => lesson.isPreview ? lesson : {
        id: lesson.id, title: lesson.title, lessonType: lesson.lessonType,
        durationMinutes: lesson.durationMinutes, isPreview: false,
        youtubeId: '', description: '', textContent: '', resources: [],
      }),
    })),
  }
}

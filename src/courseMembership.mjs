// E-learning is exclusive to Pro/Admin; self-study courses also include Plus.
export const hasCourseTier=(role,course='')=>['student','admin'].includes(role)||(role==='plus'&&!course.startsWith('elearning/'))

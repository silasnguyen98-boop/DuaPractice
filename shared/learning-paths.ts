export type LearningPathNode={id:string;kind:'study'|'practice'|'certificate';course:string}
export type LearningPathLevel={id:string;title:string;description:string;nodes:LearningPathNode[]}
export type LearningPathDefinition={id:string;name:string;title:string;description:string;enabled:boolean;sortOrder:number;levels:LearningPathLevel[];revision:number;updatedAt:number;participantCount?:number;participantAvatars?:string[]}
export type LearningPathResource={id:string;title:string;kind:LearningPathNode['kind'];path:string;visible:boolean}

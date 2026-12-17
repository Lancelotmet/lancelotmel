import type {TeachingGuide} from './teaching-guides';
const themes:Record<string,string>={
 A1:'people people objects objects time people time people objects people route time',
 A2:'objects time message time objects objects time people route objects route time',
 B1:'time time time route evidence message objects people route message message route',
 B2:'time time evidence message time people evidence people message message route objects',
 C1:'message message evidence message route evidence message people objects message evidence evidence',
 AA:'route people route people evidence people time evidence message time message objects evidence objects route evidence evidence people message people route message evidence time'
};
export function illustrationFor(id:string):TeachingGuide['visual']{
 const [level,order]=id.startsWith('AA')?['AA',id.slice(2)]:id.split('-');return (themes[level]?.split(' ')[Number(order)-1]||'message') as TeachingGuide['visual'];
}

var e=e=>({type:`doc`,content:e.split(/\r?\n/).map(e=>({type:`paragraph`,...e?{content:[{type:`text`,text:e}]}:{}}))});function t(e){if(!e)return``;if(e.type===`text`)return e.text??``;let n=(e.content??[]).map(e=>e.type===`hardBreak`?`
`:t(e)),r=e.content?.some(e=>e.type!==`text`&&e.type!==`hardBreak`);return n.join(r?`
`:``).trim()}function n(e){if(!e||e.type===`heading`)return``;if(e.type===`text`)return e.text??``;let t=(e.content??[]).filter(e=>e.type!==`heading`),r=t.map(n),i=t.some(e=>e.type!==`text`&&e.type!==`hardBreak`);return r.join(i?`
`:``).trim()}function r(e){return[t(e.doc),e.title,e.caption,e.url,e.description,e.label,e.name,...(e.items??[]).map(e=>e.text),...(e.rows??[]).flat()].filter(Boolean).join(` `).replace(/\s+/g,` `).trim()}function i(e){let t=e.searchText||e.type;return t.length>60?`${t.slice(0,60)}…`:t}function a(e){if(e.type===`hardBreak`)return`  
`;if(e.type!==`text`)return(e.content??[]).map(a).join(``);let t=e.text??``;for(let n of e.marks??[])n.type===`bold`?t=`**${t}**`:n.type===`italic`?t=`*${t}*`:n.type===`strike`?t=`~~${t}~~`:n.type===`code`?t=`\`${t}\``:n.type===`link`&&(t=`[${t}](${String(n.attrs?.href??``)})`);return t}var o=(e,t)=>e.split(`
`).map((e,n)=>n===0||!e?e:t+e).join(`
`);function s(e){if(!e)return``;let t=()=>(e.content??[]).map(a).join(``),n=(t=`

`)=>(e.content??[]).map(s).filter(Boolean).join(t);switch(e.type){case`doc`:return n();case`paragraph`:return t();case`heading`:return`${`#`.repeat(Number(e.attrs?.level??1))} ${t()}`;case`bulletList`:return(e.content??[]).map(e=>`- ${o(s(e),`  `)}`).join(`
`);case`orderedList`:return(e.content??[]).map((e,t)=>`${t+1}. ${o(s(e),`   `)}`).join(`
`);case`listItem`:return n(`
`);case`blockquote`:return n().split(`
`).map(e=>`> ${e}`).join(`
`);case`codeBlock`:return`\`\`\`\n${(e.content??[]).map(e=>e.text??``).join(``)}\n\`\`\``;case`horizontalRule`:return`---`;default:return t()}}export{n as a,s as i,i as n,e as o,t as r,r as t};
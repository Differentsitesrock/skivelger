const skiIcon=(type)=>{
const start='<svg viewBox="0 0 150 95" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="#405b48" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">';
const end='</g></svg>';
const ski=(x,y,rot=0,skin=false)=>`
  <g transform="translate(${x} ${y}) rotate(${rot})" stroke-width="1.15">
    <path d="M-5-2V-7Q-5-8-4-8L97-8Q109-9 114-5Q111-1 98-1H-4Q-5-1-5-2Z" fill="#c6d0bd"/>
    <path d="M-2-3H97Q106-3 110-5" fill="none" stroke="#718b70" stroke-width=".8"/>
    ${skin?'<path d="M27-3.6H69V-1.6H27Z" fill="#ad956b" stroke="none"/>':''}
    <path d="M40-7.5H61V-3.5H40Z" fill="#617b62"/>
    <path d="M54-7.5V-3.5M58-7.5V-3.5" stroke="#e9e7d7" stroke-width="1"/>
  </g>`;
const skiProfile='<path d="M12 80Q46 80 65 78T113 78Q128 78 134 72Q132 81 115 81Q87 79 66 81T12 83Z" fill="#91a88c" stroke-width="1.2"/>';
const boot='<path d="M45 14q16-8 30 0l3 21 15 12 26 9q7 4 6 14H31q-5-4-2-12l8-24z" fill="#a6b69e"/><path d="M29 62h96v8H31z" fill="#486349"/><path d="m44 16 29 1 6 20-25 4-16-9z" fill="#d8dfcd"/><path d="M55 34l24 3M54 40l29 5M52 46l34 6" fill="none"/><path d="M77 16v20l-15 12" fill="none" stroke-width="3"/>';
let art;
switch(type){
case 'package': art=ski(13,69,-27,true)+ski(23,83,-27,true)+boot.replace(/^/,'<g transform="translate(58 32) scale(.57)">')+'</g>';break;
case 'ski':case 'skin': art=ski(18,65,-22,true)+ski(27,79,-22,true);break;
case 'wax': art=ski(18,65,-22)+ski(27,79,-22)+'<rect x="91" y="58" width="19" height="15" rx="3" fill="#bdab83"/>';break;
case 'combo': art=ski(17,65,-23,true)+ski(27,79,-9);break;
case 'skate': art=ski(17,65,-23)+ski(27,79,-9);break;
case 'dp': art=ski(18,65,-22)+ski(27,79,-22)+'<path d="M29 12l70 68M36 9l73 67M25 16l10-7M31 13l10-7M94 74l8-6M103 71l8-6" stroke-width="2.5"/>';break;
case 'crown': art=ski(24,66,-24)+ski(32,80,-24)+'<path d="M0 0l5-3 5 3 5-3 5 3 5-3 5 3" transform="translate(59 66) rotate(-24)" stroke="#ad956b" stroke-width="1.5" fill="none"/>';break;
case 'boot': art=boot;break;
case 'pole': art='<path d="m42 13 43 69M62 8l43 73" stroke-width="3"/><path d="m37 10 9-5 10 16-9 5zm20-5 9-4 10 16-9 5z" fill="#647e63"/><path d="M42 10q-15 0-10 16l12-7M61 5q-15 1-10 16l12-7M77 72l13-8M98 71l13-8" fill="none" stroke-width="2"/>';break;
case 'binding': art='<path d="M16 59 122 42l11 7-4 15-106 17z" fill="#c8d4c1"/><path d="M32 53l20-4 8 8-1 15-26 4-5-10z" fill="#829b81"/><path d="m58 55 51-9 7 12-54 10z" fill="#e6e8db"/><path d="M37 56l12-2 4 5-1 5-14 3" fill="none"/>';break;
case 'clothes':case 'jacket': art='<path d="M54 12l-20 8-16 40 15 7 12-24-1 39h63l-1-39 12 24 15-7-16-40-20-8-10 9H65z" fill="#96aa91"/><path d="M75 21v61M51 39l-6 39M99 39l6 39M53 61l15-4M82 57l15 4" fill="none"/><path d="M54 12l10-5 11 5 11-5 11 5-10 9H65z" fill="#d9dfcb"/>';break;
case 'pants': art='<path d="M51 12h48l8 72H83l-8-47-8 47H43z" fill="#9aac95"/><path d="M50 20h50M75 20v17M52 38l15 5M99 38l-15 5" fill="none"/>';break;
case 'glove': art='<path d="M45 80l-8-30q-5-5-1-10 4-3 12 7V22q1-7 7-6 4 0 4 6v14-22q0-7 7-6 5 0 5 6v22-20q1-6 6-5 5 1 5 6v23-12q1-7 7-5 5 1 5 7v25l-7 24z" fill="#a8b8a1"/><path d="M43 73h46v9H45zM57 47q16-6 30 0" fill="#d5ddcd"/>';break;
case 'help':art='<circle cx="75" cy="47" r="30" fill="none" stroke-dasharray="3 4"/><path d="M65 40q0-11 10-11t10 10q0 6-6 9-4 2-4 7" fill="none" stroke-width="3.5"/><path d="M75 64.5v.5" stroke-width="4.5"/>';break;
case 'adult':case 'child':art=person(72,53,type==='child'?0:5)+skiProfile;break;
case 'budget': art='<rect x="25" y="31" width="81" height="46" rx="6" fill="#dbe2cf"/><path d="M25 43h81M37 60h24" stroke-width="3"/><circle cx="106" cy="63" r="23" fill="#d0bd91"/><circle cx="106" cy="63" r="17" fill="none"/><path d="M111 54q-13-7-13 8t13 8M95 60h14M95 65h14" fill="none" stroke-width="2"/>';break;
default:art='<circle cx="75" cy="47" r="31" fill="#dce5d1"/><path d="M63 35q2-13 15-12 16 2 9 15-4 6-12 11v6M75 65v1" fill="none" stroke-width="4"/>';
}
return start+art+end;
};

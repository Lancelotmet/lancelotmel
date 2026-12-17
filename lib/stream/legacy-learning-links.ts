// Links are support relationships, not migrations of mastery or replacements of IDs.
const episodeLinks:Record<string,string>={'first-signal':'A1-04','who-is-there':'A1-01','identity-code':'A1-02','city-objects':'A1-03','night-note':'A1-11','signal-rescue':'A1-08','last-train':'A2-11','ask-for-help':'A2-08','what-happened':'A2-02','newsroom-map':'A1-04','the-evidence':'B1-05','midnight-route':'B1-12'};
const arcadeLinks:Record<string,string[]>={pairs:['A1-03','A1-11','A2-07','A2-01','B1-06','B1-09'],order:['A1-01','A1-06','A2-02','A2-07','A2-09','B1-01'],repair:['A1-02','A1-03','A2-02','A2-06','B1-04','B1-01'],sort:['A1-03','A1-11','A2-04','A1-09','B1-05','B1-11'],dialogue:['A1-09','A1-11','A2-08','A2-07','B1-11','B1-10'],evidence:['A1-11','A2-01','A2-02','A2-10','B1-06','B1-11'],listening:['A1-01','A1-04','A2-11','A2-08','B1-10','B1-12']};
const studioLinks:Record<string,Record<string,string[]>>={
 b2:{pairs:['B2-02','B2-01','B2-07','B2-12'],order:['B2-02','B2-04','B2-06','B2-03'],repair:['B1-09','B1-08','A2-06','B2-02'],sort:['B2-03','B2-11','B2-10','B2-01'],dialogue:['B2-09','B2-10','B2-08','B2-08'],evidence:['B2-07','B2-12','B2-07','B2-11'],listening:['B2-09','B2-12','B2-07','B2-08']},
 c1:{pairs:['C1-09','C1-06','C1-05','C1-02'],order:['C1-04','C1-04','C1-05','C1-10'],repair:['C1-04','C1-02','C1-09','C1-10'],sort:['C1-03','C1-01','C1-11','C1-01'],dialogue:['C1-08','C1-11','C1-05','C1-02'],evidence:['C1-03','C1-06','C1-12','C1-03'],listening:['C1-07','C1-03','C1-08','C1-01']}
};
export const legacyUnitLinks:Record<string,string>={...episodeLinks};
for(const [engine,aliases]of Object.entries(arcadeLinks))aliases.forEach((alias,i)=>{legacyUnitLinks[`arcade-${engine}-${i+1}`]=alias;});
for(const [level,engines]of Object.entries(studioLinks))for(const [engine,aliases]of Object.entries(engines))aliases.forEach((alias,i)=>{legacyUnitLinks[`studio-${level}-${engine}-${i+1}`]=alias;});
export function legacySupport(id:string){const unitId=legacyUnitLinks[id];return unitId?{unitId,purpose:'Recuperar esta relación en otro formato antes de volver a la unidad.',next:'Comparar el resultado y continuar la unidad; el progreso anterior conserva su identidad.'}:null;}

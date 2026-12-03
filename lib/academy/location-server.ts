import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {countries} from './contact';
export async function resolveLocation(country:string,city:string,otherCity='') {
  const found=countries.find(c=>c.code===country);
  if(!found)throw new Error('Elige un país de la lista.');
  const cities:string[]=JSON.parse(await readFile(path.join(process.cwd(),'public','data','locations',`${found.code}.json`),'utf8'));
  if(city==='__other__'){
    const name=otherCity.trim();
    if(name.length<2||name.length>120||/[\p{Cc}<>]/u.test(name))throw new Error('Escribe el nombre de tu ciudad.');
    return {country_code:found.code,country_name:found.name,city:name,city_listed:false};
  }
  if(!cities.includes(city))throw new Error('Elige una ciudad que corresponda al país seleccionado.');
  return {country_code:found.code,country_name:found.name,city,city_listed:true};
}

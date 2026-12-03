import {getCountries,getCountryCallingCode,parsePhoneNumberFromString,type CountryCode} from 'libphonenumber-js/min';
import countries from '@/public/data/locations/countries.json';

export {countries};
export const phoneCountries=getCountries().map(code=>({code,name:countries.find(c=>c.code===code)?.name||code,dial:`+${getCountryCallingCode(code)}`})).sort((a,b)=>a.name.localeCompare(b.name,'es'));
export function normalizePhone(value:string,country:string) {
  if(!phoneCountries.some(c=>c.code===country)||!/^[\d\s()+.-]{6,25}$/.test(value))throw new Error('Revisa el número de teléfono y el indicativo seleccionado.');
  const parsed=parsePhoneNumberFromString(value,{defaultCountry:country as CountryCode,extract:false});
  if(!parsed?.isValid()||parsed.ext||parsed.countryCallingCode!==getCountryCallingCode(country as CountryCode)||parsed.country&&parsed.country!==country)throw new Error('El teléfono no corresponde al país del indicativo. Escribe un número válido.');
  return {phone:parsed.number,calling_code:`+${parsed.countryCallingCode}`,phone_country:country};
}

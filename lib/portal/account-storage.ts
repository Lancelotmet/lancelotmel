export function accountStorageKey(namespace:string,userId:string){
 if(!/^[a-f\d-]{36}$/i.test(userId))throw new Error('A confirmed account is required for local progress.');
 return `${namespace}:${userId}`;
}

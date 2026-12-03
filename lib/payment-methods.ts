// Checkout Pro preferences: exclude Efecty without excluding PSE or card types.
export const checkoutPaymentMethods = {excluded_payment_methods:[{id:'efecty'}]};

export function withoutEfecty(methods:Record<string,any> = {}) {
  return {...methods,excluded_payment_methods:[
    ...(methods.excluded_payment_methods || []).filter((method:{id?:string}) => method.id && method.id !== 'efecty'),
    {id:'efecty'},
  ]};
}

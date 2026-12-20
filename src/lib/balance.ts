import AsyncStorage from '@react-native-async-storage/async-storage';
import { DeviceEventEmitter } from 'react-native';

const BALANCE_KEY = 'balance';
export const BALANCE_UPDATED_EVENT = 'balanceUpdated';
export const Ependiture_EVENT = 'addExpenditure';
export type  Expenditure = {id:string; amount: number; date: string; title:string;}
const EXPENDITURES_KEY = 'expenditures';


/** Kayıtlı bakiyeyi döner; yoksa/bozuksa 0. */
export async function getBalance(): Promise<number> {
  const saved = await AsyncStorage.getItem(BALANCE_KEY);
  const value = saved === null ? 0 : parseFloat(saved);
  return Number.isNaN(value) ? 0 : value;
}

/** Bakiyeyi yazar ve dinleyicilere haber verir. */
export async function setBalance(value: number): Promise<void> {
  await AsyncStorage.setItem(BALANCE_KEY, value.toString());
  DeviceEventEmitter.emit(BALANCE_UPDATED_EVENT, value);
}
// ** Harcamaları döner
export async function getExpenditures(): Promise<Expenditure[]> {
  const saved = await AsyncStorage.getItem(EXPENDITURES_KEY);
  try {return saved ? JSON.parse(saved): [];} catch {return [];}
}

// ** Harcama ekler
export async function setExpendirute(amount: number,title:string): Promise<void> {
   const list = await getExpenditures();
   const item : Expenditure = {id:Math.random().toString(),amount, date:new Date().toISOString(), title }
   const next = [item, ...list]
  await AsyncStorage.setItem(EXPENDITURES_KEY,JSON.stringify(next));
  DeviceEventEmitter.emit(Ependiture_EVENT , next);
 
}

/** Mevcut bakiyeye tutar ekler, yeni bakiyeyi döner. */
export async function addToBalance(amount: number): Promise<number> {
  const next = (await getBalance()) + amount;
  await setBalance(next);
  return next;
}
export async function removalToBalance(amount: number,title:string): Promise<number> {
  const current = (await getBalance ());
  if(amount> current)
  throw new Error ("Yetersiz Bakiye")
  const next = (await getBalance ()) - amount;
  await setBalance(next);
  await setExpendirute(amount,title);
  return next;
}

/** Bakiye değiştiğinde (ör. AddModal'dan ekleme) listener'ı çağırır.
 *  Dönen fonksiyon dinlemeyi bırakır (ekran kapanınca çağrılmalı). */
export function onBalanceChange(listener: (value: number) => void): () => void {
  const sub = DeviceEventEmitter.addListener(BALANCE_UPDATED_EVENT, listener);
  return () => sub.remove();
}
/** Bakiyeyi siler ve dinleyenlere 0 gönderir. */
export async function clearBalance():Promise<void>
{
  await AsyncStorage.removeItem(BALANCE_KEY);
  DeviceEventEmitter.emit(BALANCE_UPDATED_EVENT,0);
}
/** Tüm harcamaları siler ve listeyi dinleyenlere boş liste gönderir. */
export async function clearExpenditures():Promise<void>
{
  await AsyncStorage.removeItem(EXPENDITURES_KEY);

  DeviceEventEmitter.emit(Ependiture_EVENT, []);
}



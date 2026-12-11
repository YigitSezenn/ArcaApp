import { Ependiture_EVENT, Expenditure, getExpenditures } from '@/lib/balance';
import { Theme } from '@/lib/theme';
import { useEffect, useState } from 'react';
import { DeviceEventEmitter, FlatList, Image, StyleSheet, Text, View } from 'react-native';

export default function ExpenditureList() {
   const [items, setItems] = useState<Expenditure[]>([]);
   useEffect (() =>{
    getExpenditures().then(setItems);
    const sub = DeviceEventEmitter.addListener(Ependiture_EVENT,setItems);
    return () => sub.remove();
   },[]);
  return (
   <FlatList
   style={styles.list}
   contentContainerStyle={styles.content}
   data={items}
   keyExtractor={(item)=>item.id}
   ListHeaderComponent={<Text style = {styles.header}>Son İşlemleriniz</Text>}
   ItemSeparatorComponent={()=><View style={styles.separator}/> }
   renderItem={({item})=>  (
    <View style={styles.item}>
        <View style ={styles.icon}>
            <Image source={require('@/assets/icon/expenses.png')} 
            style= {styles.iconImage}
            resizeMode='contain'
            />
        </View>
        <View style={styles.info}>
        <Text style={styles.label}>{item.title||'Harcama'}</Text>
        <Text style={styles.date}>{new Date(item.date).toLocaleString('tr-TR')}</Text>
        </View>
        <Text style = {styles.amount}>-{item.amount.toFixed(2)}₺</Text>
    </View>

   )}
    ListEmptyComponent={
    <View style ={styles.empty}>
    <Text style = {styles.emptyTitle}>Henüz harcama yok</Text>
    <Text style = {styles.emptyText}>Harcama ekleyerek başlayabilirsin</Text>
    </View>
    }
   >

   </FlatList>
  )
}

const styles = StyleSheet.create({
list:
{
    flex:1,
    marginTop:24,
    backgroundColor:Theme.dark.panel,
    borderTopLeftRadius:28,
    borderTopRightRadius:28,
},
content:
{
    paddingHorizontal:24,
    paddingBottom:120, // tab bar listenin üstünde yüzüyor; son öğe barın arkasında kalmasın
    paddingTop:12,
},
header:
{
    fontSize:14,
    fontWeight:'700',
    color:Theme.dark.accent,
    marginBottom:12,
    marginTop:8
},
separator:
{
    height:10
},
item:
{
    flexDirection:'row',
    alignItems:'center',
    padding:14,
    borderRadius:14,
    backgroundColor:Theme.dark.card,
    borderWidth:2,
    borderColor:Theme.dark.border,
    shadowColor:"#000",
    shadowOffset:{width:0,height:4},
    shadowOpacity:0.3,
    shadowRadius:8,
    elevation:3,
},
icon:
{
    width:40,
    height:40,
    borderRadius:20,
    backgroundColor:Theme.dark.muted,
    justifyContent:'center',
    alignItems:'center',
    marginRight:12,
},
iconImage:
{
    width:30,
    height:30,
},
info:
{
    flex:1,
},
label:
{
    fontSize: 15,
    fontWeight: '600',
    color: Theme.dark.text,
},
date:
{
    fontSize: 13,
    fontWeight: '400',
    color: Theme.dark.muted,
    marginTop: 4,
  },
  amount:
  {
    fontSize: 15,
    fontWeight: '700',
    color: Theme.dark.danger,
  },
  empty:
  {
    alignItems:'center',
    paddingVertical:40,
    borderRadius:14,
    backgroundColor:Theme.dark.card,
    borderColor:Theme.dark.muted,
    borderWidth:2,
    borderStyle:"dashed"
  },
  emptyTitle:
  {
    fontSize:15,
    fontWeight:'700',
    color:Theme.dark.text,
    marginBottom:4
  },
    emptyText: {
    fontSize: 13,
    color: Theme.dark.muted,
    marginTop: 4,
  },



});

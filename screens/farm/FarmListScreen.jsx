// frontend/screens/farm/FarmListScreen.jsx
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet,
         Alert, Modal, TextInput, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getAllFarms, createFarm, deleteFarm } from '../../services/api';

export default function FarmListScreen({ navigation }) {
  const [farms,   setFarms]   = useState([]);
  const [refresh, setRefresh] = useState(false);
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ farm_name:'', province:'', district:'', total_area:'' });

  const load = useCallback(async () => {
    try {
      setRefresh(true);
      const data = await getAllFarms();
      setFarms(data?.data || data || []);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setRefresh(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const add = async () => {
    if (!form.farm_name.trim()) return Alert.alert('ข้อผิดพลาด','กรุณากรอกชื่อฟาร์ม');
    try {
      await createFarm({ ...form, total_area: parseFloat(form.total_area)||null });
      setModal(false);
      setForm({ farm_name:'', province:'', district:'', total_area:'' });
      load();
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const del = (id, name) => Alert.alert('ลบฟาร์ม', `ลบ "${name}" ?`, [
    { text:'ยกเลิก' },
    { text:'ลบ', style:'destructive', onPress: async () => {
      await deleteFarm(id); load();
    }},
  ]);

  return (
    <View style={s.root}>
      <FlatList
        data={farms}
        keyExtractor={i=>String(i.farm_id)}
        refreshControl={<RefreshControl refreshing={refresh} onRefresh={load} />}
        contentContainerStyle={s.list}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyIcon}>🌾</Text>
            <Text style={s.emptyT}>ยังไม่มีฟาร์ม</Text>
            <Text style={s.emptySub}>กดปุ่ม + เพื่อเพิ่มฟาร์มแรก</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => navigation.navigate('FarmDetail', { farm: item })}>
            <View style={s.cardRow}>
              <View style={s.farmIcon}><Text style={{fontSize:26}}>🌾</Text></View>
              <View style={s.cardInfo}>
                <Text style={s.cardName}>{item.farm_name}</Text>
                <Text style={s.cardSub}>{[item.province, item.district].filter(Boolean).join(' · ') || 'ไม่ระบุที่ตั้ง'}</Text>
                {item.total_area ? <Text style={s.cardArea}>{item.total_area} ไร่</Text> : null}
              </View>
              <TouchableOpacity onPress={()=>del(item.farm_id, item.farm_name)} style={s.delBtn}>
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={18} color="#ccc" />
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={s.fab} onPress={()=>setModal(true)}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add Farm Modal */}
      <Modal visible={modal} transparent animationType="slide">
        <View style={s.overlay}>
          <View style={s.sheet}>
            <Text style={s.sheetTitle}>เพิ่มฟาร์มใหม่</Text>
            {[
              ['ชื่อฟาร์ม *','farm_name','เช่น ฟาร์มมะม่วงลุงสมชาย'],
              ['จังหวัด','province','เช่น เชียงใหม่'],
              ['อำเภอ','district','เช่น แม่ริม'],
              ['พื้นที่ (ไร่)','total_area','เช่น 5.5','numeric'],
            ].map(([label,key,ph,kt])=>(
              <View key={key}>
                <Text style={s.label}>{label}</Text>
                <TextInput style={s.input} value={form[key]} placeholder={ph}
                  keyboardType={kt||'default'}
                  onChangeText={v=>setForm(f=>({...f,[key]:v}))} />
              </View>
            ))}
            <View style={s.modalBtns}>
              <TouchableOpacity style={s.cancelBtn} onPress={()=>setModal(false)}>
                <Text style={s.cancelTxt}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.saveBtn} onPress={add}>
                <Text style={s.saveTxt}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root:      {flex:1,backgroundColor:'#f5f5f5'},
  list:      {padding:16,paddingBottom:90},
  card:      {backgroundColor:'#fff',borderRadius:14,padding:16,marginBottom:10,elevation:2},
  cardRow:   {flexDirection:'row',alignItems:'center'},
  farmIcon:  {width:48,height:48,backgroundColor:'#E8F5E9',borderRadius:12,justifyContent:'center',alignItems:'center',marginRight:12},
  cardInfo:  {flex:1},
  cardName:  {fontSize:16,fontWeight:'700',color:'#111',marginBottom:2},
  cardSub:   {fontSize:13,color:'#666'},
  cardArea:  {fontSize:12,color:'#4CAF50',marginTop:2,fontWeight:'600'},
  delBtn:    {padding:8,marginRight:4},
  fab:       {position:'absolute',bottom:24,right:24,width:56,height:56,borderRadius:28,
              backgroundColor:'#4CAF50',justifyContent:'center',alignItems:'center',elevation:6},
  empty:     {alignItems:'center',paddingTop:80},
  emptyIcon: {fontSize:60,marginBottom:12},
  emptyT:    {fontSize:18,fontWeight:'700',color:'#333'},
  emptySub:  {fontSize:14,color:'#999',marginTop:6},
  overlay:   {flex:1,backgroundColor:'rgba(0,0,0,0.5)',justifyContent:'flex-end'},
  sheet:     {backgroundColor:'#fff',borderTopLeftRadius:24,borderTopRightRadius:24,padding:24},
  sheetTitle:{fontSize:20,fontWeight:'700',color:'#111',marginBottom:16},
  label:     {fontSize:13,fontWeight:'600',color:'#333',marginBottom:5,marginTop:10},
  input:     {backgroundColor:'#f5f5f5',borderRadius:10,padding:12,fontSize:15,borderWidth:1,borderColor:'#e0e0e0'},
  modalBtns: {flexDirection:'row',gap:12,marginTop:20},
  cancelBtn: {flex:1,borderRadius:12,padding:14,alignItems:'center',borderWidth:1,borderColor:'#ddd'},
  cancelTxt: {fontSize:15,color:'#666',fontWeight:'600'},
  saveBtn:   {flex:1,borderRadius:12,padding:14,alignItems:'center',backgroundColor:'#4CAF50'},
  saveTxt:   {fontSize:15,color:'#fff',fontWeight:'700'},
});

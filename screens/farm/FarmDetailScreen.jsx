// frontend/screens/farm/FarmDetailScreen.jsx
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet,
         Alert, Modal, TextInput, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getPlotsByFarm, createPlot, deletePlot } from '../../services/api';

export default function FarmDetailScreen({ route, navigation }) {
  const { farm } = route.params;
  const [plots,   setPlots]   = useState([]);
  const [refresh, setRefresh] = useState(false);
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ plot_name:'', area:'' });

  const load = useCallback(async () => {
    try {
      setRefresh(true);
      const data = await getPlotsByFarm(farm.farm_id);
      setPlots(data?.data || data || []);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setRefresh(false); }
  }, [farm.farm_id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const add = async () => {
    if (!form.plot_name.trim()) return Alert.alert('ข้อผิดพลาด','กรุณากรอกชื่อแปลง');
    try {
      await createPlot({ farm_id: farm.farm_id, plot_name: form.plot_name, area: parseFloat(form.area)||null });
      setModal(false); setForm({ plot_name:'', area:'' }); load();
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const del = (id, name) => Alert.alert('ลบแปลง', `ลบ "${name}"?`,[
    {text:'ยกเลิก'},
    {text:'ลบ',style:'destructive',onPress:async()=>{await deletePlot(id);load();}},
  ]);

  return (
    <View style={s.root}>
      <View style={s.farmHdr}>
        <Text style={s.farmName}>{farm.farm_name}</Text>
        <Text style={s.farmSub}>{[farm.province,farm.district].filter(Boolean).join(' · ')||'ไม่ระบุที่ตั้ง'}</Text>
        {farm.total_area ? <Text style={s.farmArea}>📐 {farm.total_area} ไร่</Text> : null}
      </View>

      <FlatList
        data={plots}
        keyExtractor={i=>String(i.plot_id)}
        refreshControl={<RefreshControl refreshing={refresh} onRefresh={load}/>}
        contentContainerStyle={s.list}
        ListEmptyComponent={<View style={s.empty}><Text style={{fontSize:40}}>🌱</Text><Text style={s.emptyT}>ยังไม่มีแปลง</Text></View>}
        renderItem={({item})=>(
          <TouchableOpacity style={s.card} onPress={()=>navigation.navigate('PlotDetail',{plot:item,farm})}>
            <View style={s.row}>
              <View style={s.plotIcon}><Text style={{fontSize:22}}>🌱</Text></View>
              <View style={{flex:1}}>
                <Text style={s.plotName}>{item.plot_name}</Text>
                {item.area?<Text style={s.plotArea}>{item.area} ไร่</Text>:null}
              </View>
              <TouchableOpacity onPress={()=>del(item.plot_id,item.plot_name)} style={{padding:8}}>
                <Ionicons name="trash-outline" size={16} color="#EF4444"/>
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={16} color="#ccc"/>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={s.fab} onPress={()=>setModal(true)}>
        <Ionicons name="add" size={28} color="#fff"/>
      </TouchableOpacity>

      <Modal visible={modal} transparent animationType="slide">
        <View style={s.overlay}>
          <View style={s.sheet}>
            <Text style={s.sheetTitle}>เพิ่มแปลงใหม่</Text>
            <Text style={s.label}>ชื่อแปลง *</Text>
            <TextInput style={s.input} value={form.plot_name} onChangeText={v=>setForm(f=>({...f,plot_name:v}))} placeholder="เช่น แปลง A"/>
            <Text style={s.label}>พื้นที่ (ไร่)</Text>
            <TextInput style={s.input} value={form.area} onChangeText={v=>setForm(f=>({...f,area:v}))} placeholder="เช่น 2" keyboardType="numeric"/>
            <View style={s.btns}>
              <TouchableOpacity style={s.cancelBtn} onPress={()=>setModal(false)}><Text style={{color:'#666',fontWeight:'600'}}>ยกเลิก</Text></TouchableOpacity>
              <TouchableOpacity style={s.saveBtn} onPress={add}><Text style={{color:'#fff',fontWeight:'700'}}>บันทึก</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root:      {flex:1,backgroundColor:'#f5f5f5'},
  farmHdr:   {backgroundColor:'#2E7D32',padding:20},
  farmName:  {fontSize:22,fontWeight:'800',color:'#fff'},
  farmSub:   {fontSize:13,color:'rgba(255,255,255,0.7)',marginTop:3},
  farmArea:  {fontSize:13,color:'#A5D6A7',marginTop:4},
  list:      {padding:16,paddingBottom:90},
  card:      {backgroundColor:'#fff',borderRadius:14,padding:14,marginBottom:10,elevation:2},
  row:       {flexDirection:'row',alignItems:'center'},
  plotIcon:  {width:42,height:42,backgroundColor:'#E8F5E9',borderRadius:10,justifyContent:'center',alignItems:'center',marginRight:12},
  plotName:  {fontSize:15,fontWeight:'700',color:'#111'},
  plotArea:  {fontSize:12,color:'#666',marginTop:2},
  empty:     {alignItems:'center',paddingTop:60,gap:8},
  emptyT:    {fontSize:16,color:'#666'},
  fab:       {position:'absolute',bottom:24,right:24,width:56,height:56,borderRadius:28,backgroundColor:'#4CAF50',justifyContent:'center',alignItems:'center',elevation:6},
  overlay:   {flex:1,backgroundColor:'rgba(0,0,0,0.5)',justifyContent:'flex-end'},
  sheet:     {backgroundColor:'#fff',borderTopLeftRadius:24,borderTopRightRadius:24,padding:24},
  sheetTitle:{fontSize:20,fontWeight:'700',marginBottom:14},
  label:     {fontSize:13,fontWeight:'600',color:'#333',marginBottom:5,marginTop:10},
  input:     {backgroundColor:'#f5f5f5',borderRadius:10,padding:12,fontSize:15,borderWidth:1,borderColor:'#e0e0e0'},
  btns:      {flexDirection:'row',gap:12,marginTop:20},
  cancelBtn: {flex:1,borderRadius:12,padding:14,alignItems:'center',borderWidth:1,borderColor:'#ddd'},
  saveBtn:   {flex:1,borderRadius:12,padding:14,alignItems:'center',backgroundColor:'#4CAF50'},
});

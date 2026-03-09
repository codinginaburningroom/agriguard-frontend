// frontend/screens/farm/PlotDetailScreen.jsx
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet,
         Alert, Modal, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from '@react-navigation/native';
import { getActivePlotCrops, getAllCrops, createPlotCrop, getAppLogsByPlotCrop } from '../../services/api';
// ✅ FIX: import formatDate
import { formatDate } from '../../services/formatDate';

export default function PlotDetailScreen({ route, navigation }) {
  const { plot, farm } = route.params;
  const [crops,    setCrops]    = useState([]);
  const [allCrops, setAllCrops] = useState([]);
  const [logs,     setLogs]     = useState([]);
  const [refresh,  setRefresh]  = useState(false);
  const [modal,    setModal]    = useState(false);
  const [selCrop,  setSelCrop]  = useState('');

  const load = useCallback(async () => {
    try {
      setRefresh(true);
      const [c, all] = await Promise.all([
        getActivePlotCrops(plot.plot_id),
        getAllCrops(),
      ]);
      const cropList = c?.data || c || [];
      setCrops(cropList);
      setAllCrops(all?.data || all || []);
      if (cropList.length) {
        const logData = await getAppLogsByPlotCrop(cropList[0].plot_crop_id);
        setLogs(logData?.data || logData || []);
      }
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setRefresh(false); }
  }, [plot.plot_id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addCrop = async () => {
    if (!selCrop) return Alert.alert('ข้อผิดพลาด', 'เลือกพืชก่อน');
    try {
      await createPlotCrop({
        plot_id:      plot.plot_id,
        crop_id:      selCrop,
        planting_date: new Date().toISOString().split('T')[0],
      });
      setModal(false); load();
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const activeCrop = crops[0];

  return (
    <ScrollView style={s.root} refreshControl={<RefreshControl refreshing={refresh} onRefresh={load}/>}>
      {/* Header */}
      <View style={s.hdr}>
        <Text style={s.plotName}>{plot.plot_name}</Text>
        <Text style={s.farmName}>📍 {farm.farm_name}</Text>
        {plot.area ? <Text style={s.area}>📐 {plot.area} ไร่</Text> : null}
      </View>

      {/* Active Crop */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>พืชที่ปลูก</Text>
        {activeCrop ? (
          <View style={s.cropCard}>
            <Text style={s.cropIcon}>🌱</Text>
            <View style={{ flex:1 }}>
              <Text style={s.cropName}>{activeCrop.crop_name_th}</Text>
              {/* ✅ FIX: formatDate แทน raw string */}
              <Text style={s.cropDate}>ปลูกวันที่ {formatDate(activeCrop.planting_date)}</Text>
            </View>
            <View style={s.activeBadge}>
              <Text style={s.activeTxt}>กำลังปลูก</Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={s.addCropBtn} onPress={() => setModal(true)}>
            <Ionicons name="add-circle-outline" size={20} color="#4CAF50"/>
            <Text style={s.addCropTxt}>เพิ่มพืชที่ปลูก</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Action buttons */}
      {activeCrop && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>การจัดการ</Text>
          <View style={s.actionRow}>
            <TouchableOpacity style={s.actionBtn}
              onPress={() => navigation.navigate('Recommendation', { plotCrop:activeCrop, plot, farm })}>
              <Text style={s.actionIcon}>🔄</Text>
              <Text style={s.actionTxt}>ขอคำแนะนำ MOA</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Log history */}
      {logs.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>ประวัติการใช้สาร ({logs.length} ครั้ง)</Text>
          {logs.slice(0, 5).map(log => (
            <View key={log.log_id} style={s.logCard}>
              <View style={s.logDate}>
                <Ionicons name="calendar-outline" size={14} color="#4CAF50"/>
                {/* ✅ FIX: formatDate แทน raw string */}
                <Text style={s.logDateTxt}>{formatDate(log.application_date)}</Text>
              </View>
              {log.products  && <Text style={s.logProducts}>🧪 {log.products}</Text>}
              {log.moa_codes && <Text style={s.logMoa}>MOA: {log.moa_codes}</Text>}
            </View>
          ))}
        </View>
      )}

      <View style={{ height:40 }}/>

      {/* Add Crop Modal */}
      <Modal visible={modal} transparent animationType="slide">
        <View style={s.overlay}>
          <View style={s.sheet}>
            <Text style={s.sheetTitle}>เลือกพืชที่ปลูก</Text>
            <View style={s.pickerWrap}>
              <Picker selectedValue={selCrop} onValueChange={v => setSelCrop(v)}>
                <Picker.Item label="-- เลือกพืช --" value=""/>
                {allCrops.map(c => (
                  <Picker.Item key={c.crop_id} label={c.crop_name_th} value={c.crop_id}/>
                ))}
              </Picker>
            </View>
            <View style={s.btns}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setModal(false)}>
                <Text style={{ color:'#666', fontWeight:'600' }}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.saveBtn} onPress={addCrop}>
                <Text style={{ color:'#fff', fontWeight:'700' }}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root:        { flex:1, backgroundColor:'#f5f5f5' },
  hdr:         { backgroundColor:'#388E3C', padding:20 },
  plotName:    { fontSize:22, fontWeight:'800', color:'#fff' },
  farmName:    { fontSize:13, color:'rgba(255,255,255,0.75)', marginTop:3 },
  area:        { fontSize:13, color:'#C8E6C9', marginTop:3 },
  section:     { margin:16, marginBottom:0 },
  sectionTitle:{ fontSize:14, fontWeight:'700', color:'#555', marginBottom:10, textTransform:'uppercase', letterSpacing:0.5 },
  cropCard:    { backgroundColor:'#fff', borderRadius:14, padding:14, flexDirection:'row', alignItems:'center', elevation:2 },
  cropIcon:    { fontSize:28, marginRight:12 },
  cropName:    { fontSize:16, fontWeight:'700', color:'#111' },
  cropDate:    { fontSize:12, color:'#666', marginTop:2 },
  activeBadge: { backgroundColor:'#E8F5E9', borderRadius:8, paddingHorizontal:10, paddingVertical:4 },
  activeTxt:   { fontSize:11, color:'#4CAF50', fontWeight:'700' },
  addCropBtn:  { backgroundColor:'#fff', borderRadius:14, padding:16, flexDirection:'row', alignItems:'center', gap:8, elevation:2, borderWidth:1, borderColor:'#E8F5E9', borderStyle:'dashed' },
  addCropTxt:  { fontSize:15, color:'#4CAF50', fontWeight:'600' },
  actionRow:   { gap:10 },
  actionBtn:   { backgroundColor:'#fff', borderRadius:14, padding:16, flexDirection:'row', alignItems:'center', gap:10, elevation:2 },
  actionIcon:  { fontSize:24 },
  actionTxt:   { fontSize:15, fontWeight:'600', color:'#111' },
  logCard:     { backgroundColor:'#fff', borderRadius:12, padding:12, marginBottom:8, elevation:1 },
  logDate:     { flexDirection:'row', alignItems:'center', gap:4, marginBottom:4 },
  logDateTxt:  { fontSize:13, fontWeight:'600', color:'#333' },
  logProducts: { fontSize:13, color:'#333', marginBottom:2 },
  logMoa:      { fontSize:11, color:'#4CAF50', fontWeight:'600' },
  overlay:     { flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end' },
  sheet:       { backgroundColor:'#fff', borderTopLeftRadius:24, borderTopRightRadius:24, padding:24 },
  sheetTitle:  { fontSize:20, fontWeight:'700', marginBottom:14 },
  pickerWrap:  { borderWidth:1, borderColor:'#e0e0e0', borderRadius:10, overflow:'hidden', backgroundColor:'#f5f5f5' },
  btns:        { flexDirection:'row', gap:12, marginTop:20 },
  cancelBtn:   { flex:1, borderRadius:12, padding:14, alignItems:'center', borderWidth:1, borderColor:'#ddd' },
  saveBtn:     { flex:1, borderRadius:12, padding:14, alignItems:'center', backgroundColor:'#4CAF50' },
});
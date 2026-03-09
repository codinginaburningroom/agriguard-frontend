// frontend/screens/recommendation/SprayLogScreen.jsx
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet,
         TextInput, Alert, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createAppLog, createAppItem } from '../../services/api';

export default function SprayLogScreen({ route, navigation }) {
  const { plotCrop, plot, farm, target, moa, ingredient, product } = route.params;
  const [date,    setDate]    = useState(new Date().toISOString().split('T')[0]);
  const [method,  setMethod]  = useState('พ่นทางใบ');
  const [weather, setWeather] = useState('');
  const [notes,   setNotes]   = useState('');
  const [rateUsed,setRate]    = useState(String(product.recommended_rate_min||''));
  const [water,   setWater]   = useState('20');
  const [loading, setLoading] = useState(false);

  const METHODS = ['พ่นทางใบ','ราดดิน','โรยดิน','ผสมน้ำหมัก'];

  const save = async () => {
    try {
      setLoading(true);
      // 1. Create log
      const logRes = await createAppLog({
        plot_crop_id:      plotCrop.plot_crop_id,
        application_date:  date,
        application_method: method,
        weather_condition: weather||null,
        notes:             notes||null,
      });
      const log_id = logRes?.data?.log_id || logRes?.log_id;

      // 2. Create item (with snapshots for MOA rotation)
      await createAppItem({
        log_id,
        product_id:           product.product_id,
        target_id:            target.target_id,
        rate_used:            parseFloat(rateUsed)||null,
        rate_unit:            product.rate_unit,
        water_volume:         parseFloat(water)||null,
        moa_code_snapshot:    moa.moa_code,
        product_name_snapshot: product.product_name,
      });

      Alert.alert('✅ บันทึกสำเร็จ','บันทึกการใช้สารเรียบร้อยแล้ว',[
        { text:'ตกลง', onPress:()=>navigation.popToTop() },
      ]);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  const InfoRow = ({ label, value, accent }) => (
    <View style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={[s.infoValue, accent && s.infoAccent]}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <TouchableOpacity onPress={()=>navigation.goBack()} style={{marginRight:12}}>
          <Ionicons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <Text style={s.headerTitle}>บันทึกการพ่นสาร</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {/* Summary */}
        <View style={s.summaryCard}>
          <Text style={s.summaryTitle}>📋 สรุปการใช้สาร</Text>
          <InfoRow label="ฟาร์ม"    value={farm.farm_name}/>
          <InfoRow label="แปลง"     value={plot.plot_name}/>
          <InfoRow label="พืช"      value={plotCrop.crop_name_th}/>
          <View style={s.divider}/>
          <InfoRow label="ศัตรูพืช"  value={target.target_name_th}/>
          <InfoRow label="กลุ่ม MOA" value={`${moa.moa_code} — ${moa.moa_name_th}`} accent/>
          <InfoRow label="สารสามัญ"  value={ingredient.active_ingredient}/>
          <InfoRow label="ยี่ห้อ"    value={product.product_name}/>
          {product.phi_days && (
            <View style={s.phiAlert}>
              <Ionicons name="warning" size={16} color="#D97706"/>
              <Text style={s.phiAlertTxt}>PHI {product.phi_days} วัน — ห้ามเก็บเกี่ยวก่อนหน้านี้</Text>
            </View>
          )}
        </View>

        {/* Form */}
        <View style={s.formCard}>
          <Text style={s.formTitle}>รายละเอียดการพ่น</Text>

          <Text style={s.label}>วันที่พ่น</Text>
          <TextInput style={s.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD"/>

          <Text style={s.label}>วิธีการพ่น</Text>
          <View style={s.methodRow}>
            {METHODS.map(m=>(
              <TouchableOpacity key={m} style={[s.methodBtn, method===m && s.methodBtnActive]}
                onPress={()=>setMethod(m)}>
                <Text style={[s.methodTxt, method===m && s.methodTxtActive]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.label}>อัตราที่ใช้ ({product.rate_unit})</Text>
          <TextInput style={s.input} value={rateUsed} onChangeText={setRate}
            keyboardType="numeric" placeholder={`แนะนำ ${product.recommended_rate_min}–${product.recommended_rate_max}`}/>

          <Text style={s.label}>ปริมาณน้ำ (ลิตร)</Text>
          <TextInput style={s.input} value={water} onChangeText={setWater} keyboardType="numeric" placeholder="20"/>

          <Text style={s.label}>สภาพอากาศ</Text>
          <TextInput style={s.input} value={weather} onChangeText={setWeather} placeholder="เช่น แดดจัด, มีเมฆ"/>

          <Text style={s.label}>หมายเหตุ</Text>
          <TextInput style={[s.input,{height:80,textAlignVertical:'top'}]} value={notes}
            onChangeText={setNotes} multiline placeholder="หมายเหตุเพิ่มเติม..."/>
        </View>
      </ScrollView>

      <TouchableOpacity style={[s.saveBtn, loading&&s.saveBtnOff]} onPress={save} disabled={loading}>
        <Ionicons name="save" size={20} color="#fff" style={{marginRight:8}}/>
        <Text style={s.saveBtnTxt}>{loading?'กำลังบันทึก...':'บันทึกการพ่น'}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root:        {flex:1,backgroundColor:'#f5f5f5'},
  header:      {backgroundColor:'#2E7D32',padding:16,flexDirection:'row',alignItems:'center'},
  headerTitle: {fontSize:18,fontWeight:'700',color:'#fff'},
  content:     {padding:16,paddingBottom:100},
  summaryCard: {backgroundColor:'#fff',borderRadius:16,padding:18,marginBottom:14,elevation:2},
  summaryTitle:{fontSize:16,fontWeight:'700',color:'#111',marginBottom:14},
  infoRow:     {flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:5},
  infoLabel:   {fontSize:13,color:'#666',flex:1},
  infoValue:   {fontSize:13,fontWeight:'600',color:'#333',flex:2,textAlign:'right'},
  infoAccent:  {color:'#2E7D32'},
  divider:     {height:1,backgroundColor:'#f0f0f0',marginVertical:8},
  phiAlert:    {flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'#FEF3C7',borderRadius:8,padding:10,marginTop:10},
  phiAlertTxt: {fontSize:13,color:'#D97706',fontWeight:'600',flex:1},
  formCard:    {backgroundColor:'#fff',borderRadius:16,padding:18,elevation:2},
  formTitle:   {fontSize:16,fontWeight:'700',color:'#111',marginBottom:14},
  label:       {fontSize:13,fontWeight:'600',color:'#333',marginBottom:5,marginTop:10},
  input:       {backgroundColor:'#f5f5f5',borderRadius:10,padding:12,fontSize:15,borderWidth:1,borderColor:'#e0e0e0'},
  methodRow:   {flexDirection:'row',flexWrap:'wrap',gap:8},
  methodBtn:   {borderRadius:100,paddingHorizontal:12,paddingVertical:7,borderWidth:1,borderColor:'#ddd',backgroundColor:'#fff'},
  methodBtnActive:{backgroundColor:'#4CAF50',borderColor:'#4CAF50'},
  methodTxt:   {fontSize:13,color:'#555'},
  methodTxtActive:{color:'#fff',fontWeight:'600'},
  saveBtn:     {position:'absolute',bottom:0,left:0,right:0,backgroundColor:'#4CAF50',padding:18,
                flexDirection:'row',justifyContent:'center',alignItems:'center'},
  saveBtnOff:  {opacity:0.5},
  saveBtnTxt:  {fontSize:16,fontWeight:'700',color:'#fff'},
});

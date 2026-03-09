// frontend/screens/ProfileScreen.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../services/AuthContext';
import { getProfile } from '../services/api';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    getProfile().then(d => setProfile(d?.data || d)).catch(()=>{});
  }, []);

  const p = profile || user;
  const handleLogout = () => Alert.alert('ออกจากระบบ','ต้องการออกจากระบบหรือไม่?',[
    {text:'ยกเลิก'},{text:'ออก',style:'destructive',onPress:logout}
  ]);

  const Row = ({icon,label,value}) => (
    <View style={s.row}>
      <Ionicons name={icon} size={18} color="#4CAF50" style={{width:28}}/>
      <View style={{flex:1}}>
        <Text style={s.rowLabel}>{label}</Text>
        <Text style={s.rowValue}>{value||'-'}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={s.root}>
      <View style={s.avatar}>
        <View style={s.avatarCircle}><Text style={s.avatarInitial}>{(p?.username||'U')[0].toUpperCase()}</Text></View>
        <Text style={s.username}>{p?.username}</Text>
        <Text style={s.email}>{p?.email}</Text>
        <View style={s.roleBadge}><Text style={s.roleTxt}>{p?.role==='admin'?'👑 Admin':'🌾 เกษตรกร'}</Text></View>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>ข้อมูลส่วนตัว</Text>
        <Row icon="person-outline" label="ชื่อ-นามสกุล" value={p?.full_name}/>
        <Row icon="call-outline" label="เบอร์โทร" value={p?.phone}/>
        <Row icon="time-outline" label="เข้าสู่ระบบล่าสุด" value={p?.last_login ? new Date(p.last_login).toLocaleDateString('th-TH') : '-'}/>
        <Row icon="calendar-outline" label="สมัครเมื่อ" value={p?.created_at ? new Date(p.created_at).toLocaleDateString('th-TH') : '-'}/>
      </View>

      <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#EF4444"/>
        <Text style={s.logoutTxt}>ออกจากระบบ</Text>
      </TouchableOpacity>
      <View style={{height:40}}/>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root:         {flex:1,backgroundColor:'#f5f5f5'},
  avatar:       {backgroundColor:'#2E7D32',padding:32,alignItems:'center'},
  avatarCircle: {width:80,height:80,borderRadius:40,backgroundColor:'rgba(255,255,255,0.25)',
                 justifyContent:'center',alignItems:'center',marginBottom:12},
  avatarInitial:{fontSize:36,fontWeight:'800',color:'#fff'},
  username:     {fontSize:22,fontWeight:'800',color:'#fff'},
  email:        {fontSize:13,color:'rgba(255,255,255,0.7)',marginTop:3},
  roleBadge:    {backgroundColor:'rgba(255,255,255,0.2)',borderRadius:100,paddingHorizontal:12,paddingVertical:4,marginTop:8},
  roleTxt:      {fontSize:13,color:'#fff',fontWeight:'600'},
  card:         {backgroundColor:'#fff',borderRadius:16,margin:16,padding:16,elevation:2},
  cardTitle:    {fontSize:15,fontWeight:'700',color:'#111',marginBottom:14},
  row:          {flexDirection:'row',alignItems:'center',paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#f5f5f5'},
  rowLabel:     {fontSize:12,color:'#999'},
  rowValue:     {fontSize:14,fontWeight:'600',color:'#333',marginTop:2},
  logoutBtn:    {flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,
                 margin:16,padding:16,borderRadius:14,borderWidth:1,borderColor:'#FCA5A5',backgroundColor:'#FFF5F5'},
  logoutTxt:    {fontSize:16,color:'#EF4444',fontWeight:'700'},
});

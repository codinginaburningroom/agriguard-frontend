// frontend/screens/admin/AdminDashboardScreen.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { adminDashboard } from '../../services/api';

export default function AdminDashboardScreen({ navigation }) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  const load = async () => {
    try {
      setRefresh(true);
      const d = await adminDashboard();
      setData(d?.data || d);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefresh(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#4CAF50"/></View>;

  const StatCard = ({ icon, label, value, color, sub }) => (
    <View style={[s.statCard,{borderLeftColor:color}]}>
      <Text style={[s.statIcon,{color}]}>{icon}</Text>
      <Text style={s.statValue}>{value ?? '-'}</Text>
      <Text style={s.statLabel}>{label}</Text>
      {sub && <Text style={s.statSub}>{sub}</Text>}
    </View>
  );

  return (
    <ScrollView style={s.root} refreshControl={<RefreshControl refreshing={refresh} onRefresh={load}/>}>
      {/* Stats grid */}
      <View style={s.statsGrid}>
        <StatCard icon="👥" label="ผู้ใช้ทั้งหมด"   value={data?.total_users}  color="#4CAF50" sub={`ใช้งาน ${data?.active_users}`}/>
        <StatCard icon="🌾" label="ฟาร์มทั้งหมด"   value={data?.total_farms}  color="#2196F3"/>
        <StatCard icon="💊" label="บันทึกพ่นทั้งหมด" value={data?.total_sprays} color="#F59E0B"/>
        <StatCard icon="🆕" label="สมัครใหม่ 7 วัน"  value={data?.new_7d}      color="#EF4444"/>
      </View>

      {/* Quick nav */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>จัดการ</Text>
        <TouchableOpacity style={s.navCard} onPress={()=>navigation.navigate('AdminUsers')}>
          <Ionicons name="people" size={24} color="#4CAF50" style={{marginRight:14}}/>
          <View style={{flex:1}}>
            <Text style={s.navTitle}>จัดการผู้ใช้</Text>
            <Text style={s.navSub}>ดู/เปิด-ปิด/เปลี่ยน role ผู้ใช้</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#ccc"/>
        </TouchableOpacity>
        <TouchableOpacity style={s.navCard} onPress={()=>navigation.navigate('AdminLogs')}>
          <Ionicons name="document-text" size={24} color="#2196F3" style={{marginRight:14}}/>
          <View style={{flex:1}}>
            <Text style={s.navTitle}>ประวัติการพ่นทั้งระบบ</Text>
            <Text style={s.navSub}>ดูและกรองประวัติทุก user</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#ccc"/>
        </TouchableOpacity>
      </View>

      {/* Top MOA */}
      {data?.topMoA?.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>MOA ที่ใช้มากที่สุด</Text>
          {data.topMoA.map((m,i)=>(
            <View key={i} style={s.moaRow}>
              <Text style={s.moaRank}>#{i+1}</Text>
              <View style={s.moaCode}><Text style={s.moaCodeTxt}>{m.moa_code}</Text></View>
              <View style={s.moaBar}>
                <View style={[s.moaBarFill,{width:`${Math.min((m.cnt/data.topMoA[0].cnt)*100,100)}%`}]}/>
              </View>
              <Text style={s.moaCnt}>{m.cnt}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Recent users */}
      {data?.recentUsers?.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>ผู้ใช้ล่าสุด</Text>
          {data.recentUsers.map(u=>(
            <TouchableOpacity key={u.user_id} style={s.userRow}
              onPress={()=>navigation.navigate('AdminUserDetail',{user_id:u.user_id})}>
              <View style={[s.avatar,{backgroundColor:u.role==='admin'?'#FEF3C7':'#E8F5E9'}]}>
                <Text style={[s.avatarTxt,{color:u.role==='admin'?'#D97706':'#4CAF50'}]}>
                  {(u.username||'U')[0].toUpperCase()}
                </Text>
              </View>
              <View style={{flex:1}}>
                <Text style={s.uname}>{u.username} {u.role==='admin'&&'👑'}</Text>
                <Text style={s.uemail}>{u.email}</Text>
              </View>
              <View style={[s.activeDot,{backgroundColor:u.is_active?'#4CAF50':'#EF4444'}]}/>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <View style={{height:40}}/>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root:        {flex:1,backgroundColor:'#f5f5f5'},
  center:      {flex:1,justifyContent:'center',alignItems:'center'},
  hdr:         {backgroundColor:'#1B5E20',padding:20},
  hdrTitle:    {fontSize:22,fontWeight:'800',color:'#fff'},
  hdrSub:      {fontSize:13,color:'rgba(255,255,255,0.7)',marginTop:3},
  statsGrid:   {flexDirection:'row',flexWrap:'wrap',padding:12,gap:10},
  statCard:    {flex:1,minWidth:'45%',backgroundColor:'#fff',borderRadius:14,padding:14,
                elevation:2,borderLeftWidth:4},
  statIcon:    {fontSize:24,marginBottom:6},
  statValue:   {fontSize:26,fontWeight:'800',color:'#111'},
  statLabel:   {fontSize:12,color:'#666',marginTop:2},
  statSub:     {fontSize:11,color:'#4CAF50',marginTop:2},
  section:     {margin:16,marginBottom:0},
  sectionTitle:{fontSize:13,fontWeight:'700',color:'#555',marginBottom:10,textTransform:'uppercase',letterSpacing:0.5},
  navCard:     {backgroundColor:'#fff',borderRadius:14,padding:16,flexDirection:'row',alignItems:'center',
                marginBottom:10,elevation:2},
  navTitle:    {fontSize:15,fontWeight:'700',color:'#111'},
  navSub:      {fontSize:12,color:'#666',marginTop:2},
  moaRow:      {flexDirection:'row',alignItems:'center',gap:8,paddingVertical:8,
                borderBottomWidth:1,borderBottomColor:'#f0f0f0'},
  moaRank:     {fontSize:12,color:'#999',width:24},
  moaCode:     {backgroundColor:'#2196F3',borderRadius:8,paddingHorizontal:8,paddingVertical:3},
  moaCodeTxt:  {color:'#fff',fontWeight:'800',fontSize:12},
  moaBar:      {flex:1,height:8,backgroundColor:'#f0f0f0',borderRadius:4,overflow:'hidden'},
  moaBarFill:  {height:'100%',backgroundColor:'#4CAF50',borderRadius:4},
  moaCnt:      {fontSize:13,fontWeight:'700',color:'#333',width:28,textAlign:'right'},
  userRow:     {backgroundColor:'#fff',borderRadius:12,padding:12,flexDirection:'row',
                alignItems:'center',marginBottom:8,elevation:1},
  avatar:      {width:40,height:40,borderRadius:20,justifyContent:'center',alignItems:'center',marginRight:12},
  avatarTxt:   {fontSize:18,fontWeight:'800'},
  uname:       {fontSize:14,fontWeight:'700',color:'#111'},
  uemail:      {fontSize:12,color:'#666',marginTop:2},
  activeDot:   {width:10,height:10,borderRadius:5},
});

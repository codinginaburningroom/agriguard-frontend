// frontend/screens/admin/AdminLogsScreen.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput,
         TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { adminGetLogs } from '../../services/api';
// ✅ FIX: import formatDateParts
import { formatDateParts } from '../../services/formatDate';

export default function AdminLogsScreen() {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);
  const [userId,  setUserId]  = useState('');
  const [from,    setFrom]    = useState('');
  const [to,      setTo]      = useState('');

  const load = async () => {
    try {
      setRefresh(true);
      const params = { limit: 50 };
      if (userId) params.user_id   = userId;
      if (from)   params.from_date = from;
      if (to)     params.to_date   = to;
      const d = await adminGetLogs(params);
      setLogs(d?.data || d || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefresh(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator size="large" color="#4CAF50"/>
    </View>
  );

  return (
    <View style={s.root}>
      {/* Filters */}
      <View style={s.filterBox}>
        <View style={s.filterRow}>
          <TextInput
            style={[s.filterInput, { flex:1 }]}
            value={userId} onChangeText={setUserId}
            placeholder="User ID (ว่าง=ทั้งหมด)"
            keyboardType="numeric"
          />
        </View>
        <View style={s.filterRow}>
          <TextInput style={s.filterInput} value={from} onChangeText={setFrom} placeholder="จาก YYYY-MM-DD"/>
          <TextInput style={s.filterInput} value={to}   onChangeText={setTo}   placeholder="ถึง YYYY-MM-DD"/>
        </View>
        <TouchableOpacity style={s.searchBtn} onPress={load}>
          <Ionicons name="search" size={16} color="#fff"/>
          <Text style={s.searchBtnTxt}>ค้นหา</Text>
        </TouchableOpacity>
      </View>

      <Text style={s.count}>พบ {logs.length} รายการ</Text>

      <FlatList
        data={logs}
        keyExtractor={(item, idx) => `${item.log_id}-${idx}`}
        refreshControl={<RefreshControl refreshing={refresh} onRefresh={load}/>}
        contentContainerStyle={s.list}
        renderItem={({ item }) => {
          // ✅ FIX: ใช้ formatDateParts แทน split('-')
          const { day, month } = formatDateParts(item.application_date);
          return (
            <View style={s.card}>
              <View style={s.cardHdr}>
                <View style={s.dateBox}>
                  <Text style={s.day}>{day}</Text>
                  <Text style={s.mon}>{month}</Text>
                </View>
                <View style={{ flex:1 }}>
                  <View style={s.userRow}>
                    <Ionicons name="person" size={12} color="#4CAF50"/>
                    <Text style={s.userName}>
                      {item.username}{item.full_name ? ` (${item.full_name})` : ''}
                    </Text>
                  </View>
                  <Text style={s.farmInfo}>
                    {item.farm_name} · {item.plot_name} · {item.crop_name_th}
                  </Text>
                </View>
              </View>
              {item.targets   && <Text style={s.target} numberOfLines={1}>🐛 {item.targets}</Text>}
              {item.products  && <Text style={s.prod}   numberOfLines={1}>🧪 {item.products}</Text>}
              {item.moa_codes && <Text style={s.moa}>MOA: {item.moa_codes}</Text>}
            </View>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root:        { flex:1, backgroundColor:'#f5f5f5' },
  center:      { flex:1, justifyContent:'center', alignItems:'center' },
  filterBox:   { backgroundColor:'#fff', padding:12, elevation:2, gap:8 },
  filterRow:   { flexDirection:'row', gap:8 },
  filterInput: { flex:1, backgroundColor:'#f5f5f5', borderRadius:8, padding:10,
                 fontSize:13, borderWidth:1, borderColor:'#e0e0e0' },
  searchBtn:   { backgroundColor:'#4CAF50', borderRadius:8, padding:10, flexDirection:'row',
                 justifyContent:'center', alignItems:'center', gap:6 },
  searchBtnTxt:{ color:'#fff', fontWeight:'700', fontSize:13 },
  count:       { paddingHorizontal:16, paddingVertical:8, fontSize:13, color:'#666' },
  list:        { paddingHorizontal:12, paddingBottom:20 },
  card:        { backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:8, elevation:2 },
  cardHdr:     { flexDirection:'row', gap:12, marginBottom:8 },
  dateBox:     { width:40, backgroundColor:'#E8F5E9', borderRadius:8, alignItems:'center', padding:6 },
  day:         { fontSize:18, fontWeight:'800', color:'#2E7D32' },
  mon:         { fontSize:10, color:'#4CAF50', fontWeight:'600' },
  userRow:     { flexDirection:'row', alignItems:'center', gap:4, marginBottom:2 },
  userName:    { fontSize:13, fontWeight:'700', color:'#111' },
  farmInfo:    { fontSize:12, color:'#666' },
  target:      { fontSize:12, color:'#555', marginBottom:2 },
  prod:        { fontSize:12, color:'#333', marginBottom:2 },
  moa:         { fontSize:11, color:'#4CAF50', fontWeight:'600' },
});
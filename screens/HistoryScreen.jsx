// frontend/screens/HistoryScreen.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { getAllFarms, getPlotsByFarm, getActivePlotCrops, getAppLogsByPlotCrop } from '../services/api';
// ✅ FIX: ใช้ formatDateParts แทน split('-')
import { formatDateParts } from '../services/formatDate';

export default function HistoryScreen() {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  const load = async () => {
    try {
      setRefresh(true);
      const farms    = await getAllFarms();
      const farmList = farms?.data || farms || [];
      const allLogs  = [];

      for (const farm of farmList) {
        const plots    = await getPlotsByFarm(farm.farm_id);
        const plotList = plots?.data || plots || [];
        for (const plot of plotList) {
          const pcs   = await getActivePlotCrops(plot.plot_id);
          const pcList = pcs?.data || pcs || [];
          for (const pc of pcList) {
            const l     = await getAppLogsByPlotCrop(pc.plot_crop_id);
            const lList = l?.data || l || [];
            lList.forEach(log => allLogs.push({
              ...log,
              farm_name: farm.farm_name,
              plot_name: plot.plot_name,
              crop:      pc.crop_name_th,
            }));
          }
        }
      }

      allLogs.sort((a, b) => new Date(b.application_date) - new Date(a.application_date));
      setLogs(allLogs);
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
    <FlatList
      data={logs}
      keyExtractor={(item, idx) => `${item.log_id}-${idx}`}
      refreshControl={<RefreshControl refreshing={refresh} onRefresh={load}/>}
      contentContainerStyle={s.list}
      ListEmptyComponent={
        <View style={s.empty}>
          <Text style={{ fontSize:48, marginBottom:12 }}>📋</Text>
          <Text style={{ fontSize:16, fontWeight:'700', color:'#333' }}>ยังไม่มีประวัติการพ่น</Text>
        </View>
      }
      renderItem={({ item }) => {
        // ✅ FIX: ใช้ formatDateParts แทน split('-')
        const { day, month } = formatDateParts(item.application_date);
        return (
          <View style={s.card}>
            <View style={s.dateCol}>
              <Text style={s.day}>{day}</Text>
              <Text style={s.month}>{month}</Text>
            </View>
            <View style={s.info}>
              <Text style={s.farm}>{item.farm_name} · {item.plot_name}</Text>
              <Text style={s.crop}>🌱 {item.crop}</Text>
              {item.products  && <Text style={s.prod} numberOfLines={1}>🧪 {item.products}</Text>}
              {item.moa_codes && <Text style={s.moa}>MOA: {item.moa_codes}</Text>}
            </View>
          </View>
        );
      }}
    />
  );
}

const s = StyleSheet.create({
  center:  { flex:1, justifyContent:'center', alignItems:'center' },
  list:    { padding:16 },
  empty:   { alignItems:'center', paddingTop:80 },
  card:    { backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:10, flexDirection:'row', elevation:2 },
  dateCol: { width:48, alignItems:'center', marginRight:14, backgroundColor:'#E8F5E9', borderRadius:10, padding:8 },
  day:     { fontSize:22, fontWeight:'800', color:'#2E7D32' },
  month:   { fontSize:11, color:'#4CAF50', fontWeight:'600' },
  info:    { flex:1 },
  farm:    { fontSize:14, fontWeight:'700', color:'#111', marginBottom:3 },
  crop:    { fontSize:12, color:'#555', marginBottom:2 },
  prod:    { fontSize:12, color:'#333', marginBottom:2 },
  moa:     { fontSize:11, color:'#4CAF50', fontWeight:'600' },
});
// frontend/screens/admin/AdminUsersScreen.jsx
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity,
         Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { adminGetUsers, adminToggle } from '../../services/api';

export default function AdminUsersScreen({ navigation }) {
  const [users,   setUsers]   = useState([]);
  const [q,       setQ]       = useState('');
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  const load = useCallback(async (search=q) => {
    try {
      setRefresh(true);
      const d = await adminGetUsers({ search, limit: 50 });
      setUsers(d?.data || d?.users || d || []);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); setRefresh(false); }
  }, [q]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const toggle = async (id, name, isActive) => {
    Alert.alert(isActive?'ปิดใช้งาน':'เปิดใช้งาน', `${isActive?'ปิด':'เปิด'} บัญชี ${name}?`, [
      { text:'ยกเลิก' },
      { text:'ยืนยัน', onPress: async () => {
        await adminToggle(id); load();
      }},
    ]);
  };

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#4CAF50"/></View>;

  return (
    <View style={s.root}>
      <View style={s.searchBar}>
        <Ionicons name="search" size={16} color="#999" style={{marginRight:8}}/>
        <TextInput style={s.searchInput} value={q} onChangeText={v=>{setQ(v);load(v);}}
          placeholder="ค้นหา username, email..."/>
      </View>
      <Text style={s.countTxt}>ผู้ใช้ทั้งหมด {users.length} คน</Text>
      <FlatList
        data={users}
        keyExtractor={i=>String(i.user_id)}
        refreshControl={<RefreshControl refreshing={refresh} onRefresh={()=>load()}/>}
        contentContainerStyle={s.list}
        renderItem={({item}) => (
          <TouchableOpacity style={s.card}
            onPress={()=>navigation.navigate('AdminUserDetail',{user_id:item.user_id})}>
            <View style={[s.ava,{backgroundColor:item.role==='admin'?'#FEF3C7':'#E8F5E9'}]}>
              <Text style={[s.avaTxt,{color:item.role==='admin'?'#D97706':'#4CAF50'}]}>
                {(item.username||'U')[0].toUpperCase()}
              </Text>
            </View>
            <View style={s.info}>
              <View style={s.nameRow}>
                <Text style={s.username}>{item.username}</Text>
                {item.role==='admin' && <Text style={s.adminBadge}>👑 Admin</Text>}
              </View>
              <Text style={s.email}>{item.email}</Text>
              <Text style={s.stats}>🌾 {item.farm_count} ฟาร์ม · 💊 {item.spray_count} บันทึก</Text>
            </View>
            <View style={s.actions}>
              <TouchableOpacity onPress={()=>toggle(item.user_id,item.username,item.is_active)}
                style={[s.statusBtn,{backgroundColor:item.is_active?'#E8F5E9':'#FEF2F2'}]}>
                <Text style={{fontSize:11,fontWeight:'700',color:item.is_active?'#4CAF50':'#EF4444'}}>
                  {item.is_active?'ใช้งาน':'ปิดใช้'}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root:       {flex:1,backgroundColor:'#f5f5f5'},
  center:     {flex:1,justifyContent:'center',alignItems:'center'},
  searchBar:  {flexDirection:'row',alignItems:'center',backgroundColor:'#fff',margin:12,borderRadius:12,
               paddingHorizontal:12,elevation:2,borderWidth:1,borderColor:'#e0e0e0'},
  searchInput:{flex:1,paddingVertical:11,fontSize:15},
  countTxt:   {paddingHorizontal:16,paddingBottom:8,fontSize:13,color:'#666'},
  list:       {paddingHorizontal:12,paddingBottom:20},
  card:       {backgroundColor:'#fff',borderRadius:14,padding:12,marginBottom:8,
               flexDirection:'row',alignItems:'center',elevation:2},
  ava:        {width:44,height:44,borderRadius:22,justifyContent:'center',alignItems:'center',marginRight:12},
  avaTxt:     {fontSize:20,fontWeight:'800'},
  info:       {flex:1},
  nameRow:    {flexDirection:'row',alignItems:'center',gap:6},
  username:   {fontSize:14,fontWeight:'700',color:'#111'},
  adminBadge: {fontSize:11,color:'#D97706',fontWeight:'700'},
  email:      {fontSize:12,color:'#666',marginTop:2},
  stats:      {fontSize:11,color:'#999',marginTop:3},
  actions:    {gap:4},
  statusBtn:  {borderRadius:8,paddingHorizontal:10,paddingVertical:5},
});

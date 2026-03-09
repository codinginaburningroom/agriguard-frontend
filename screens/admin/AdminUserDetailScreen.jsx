// frontend/screens/admin/AdminUserDetailScreen.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../services/AuthContext';
import { formatDate } from '../../services/formatDate';
// ✅ FIX: ใช้ชื่อ function ที่มีอยู่จริงใน api.js
import { adminGetUser, adminToggle, adminSetRole } from '../../services/api';

export default function AdminUserDetailScreen({ route, navigation }) {
  // ✅ FIX: AdminUsersScreen ส่งมาเป็น user_id
  const { userId, user_id } = route.params;
  const uid = userId || user_id;
  const { logout } = useAuth();
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const data = await adminGetUser(uid);
      // ✅ FIX: backend returns { data: { user, farms, logs } } ต้องเจาะ .user
      setUser(data?.data?.user || data?.data || data);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [uid]);

  const handleToggleActive = () => {
    const action = user.is_active ? 'ระงับ' : 'เปิดใช้งาน';
    Alert.alert(`${action}ผู้ใช้`, `${action} "${user.username}" หรือไม่?`, [
      { text: 'ยกเลิก' },
      {
        text: action,
        style: user.is_active ? 'destructive' : 'default',
        onPress: async () => {
          try {
            await adminToggle(uid);
            load();
          } catch (e) { Alert.alert('Error', e.message); }
        },
      },
    ]);
  };

  const handleToggleRole = () => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const label   = newRole === 'admin' ? 'เป็น Admin' : 'เป็น User';
    Alert.alert('เปลี่ยน Role', `เปลี่ยน "${user.username}" ${label}?`, [
      { text: 'ยกเลิก' },
      {
        text: 'ยืนยัน',
        onPress: async () => {
          try {
            await adminSetRole(uid, newRole);
            load();
          } catch (e) { Alert.alert('Error', e.message); }
        },
      },
    ]);
  };

  const handleLogout = () => Alert.alert('ออกจากระบบ', 'ต้องการออกจากระบบหรือไม่?', [
    { text: 'ยกเลิก' },
    { text: 'ออก', style: 'destructive', onPress: logout },
  ]);

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator size="large" color="#4CAF50"/>
    </View>
  );

  if (!user) return (
    <View style={s.center}>
      <Text style={{ color:'#666' }}>ไม่พบข้อมูลผู้ใช้</Text>
    </View>
  );

  const Row = ({ icon, label, value }) => (
    <View style={s.row}>
      <Ionicons name={icon} size={18} color="#4CAF50" style={{ width:28 }}/>
      <View style={{ flex:1 }}>
        <Text style={s.rowLabel}>{label}</Text>
        <Text style={s.rowValue}>{value || '-'}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={s.root}>
      {/* Avatar Header */}
      <View style={[s.header, { backgroundColor: user.is_active ? '#2E7D32' : '#757575' }]}>
        <View style={s.avatarCircle}>
          <Text style={s.avatarInitial}>{(user.username||'U')[0].toUpperCase()}</Text>
        </View>
        <Text style={s.username}>{user.username}</Text>
        <Text style={s.email}>{user.email}</Text>
        <View style={s.badgeRow}>
          <View style={[s.badge, { backgroundColor:'rgba(255,255,255,0.2)' }]}>
            <Text style={s.badgeTxt}>{user.role === 'admin' ? '👑 Admin' : '🌾 User'}</Text>
          </View>
          <View style={[s.badge, { backgroundColor: user.is_active ? 'rgba(76,175,80,0.4)' : 'rgba(239,68,68,0.4)' }]}>
            <Ionicons
              name={user.is_active ? 'checkmark-circle-outline' : 'close-circle-outline'}
              size={14} color="#fff" style={{ marginRight:4 }}
            />
            <Text style={s.badgeTxt}>{user.is_active ? 'ใช้งานอยู่' : 'ถูกระงับ'}</Text>
          </View>
        </View>
      </View>

      {/* Info Card */}
      <View style={s.card}>
        <Text style={s.cardTitle}>ข้อมูลผู้ใช้</Text>
        <Row icon="person-outline"   label="ชื่อ-นามสกุล"      value={user.full_name}/>
        <Row icon="call-outline"     label="เบอร์โทร"           value={user.phone}/>
        <Row icon="time-outline"     label="เข้าสู่ระบบล่าสุด" value={formatDate(user.last_login)}/>
        <Row icon="calendar-outline" label="สมัครเมื่อ"         value={formatDate(user.created_at)}/>
      </View>

      {/* Actions */}
      <View style={s.card}>
        <Text style={s.cardTitle}>การจัดการ</Text>

        <TouchableOpacity style={s.actionBtn} onPress={handleToggleActive}>
          <Ionicons
            name={user.is_active ? 'remove-circle-outline' : 'checkmark-circle-outline'}
            size={20}
            color={user.is_active ? '#EF4444' : '#4CAF50'}
          />
          <Text style={[s.actionTxt, { color: user.is_active ? '#EF4444' : '#4CAF50' }]}>
            {user.is_active ? 'ระงับการใช้งาน' : 'เปิดใช้งาน'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.actionBtn} onPress={handleToggleRole}>
          <Ionicons name="shield-outline" size={20} color="#F59E0B"/>
          <Text style={[s.actionTxt, { color:'#F59E0B' }]}>
            เปลี่ยนเป็น {user.role === 'admin' ? 'User' : 'Admin'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#EF4444"/>
        <Text style={s.logoutTxt}>ออกจากระบบ</Text>
      </TouchableOpacity>

      <View style={{ height:40 }}/>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root:         { flex:1, backgroundColor:'#f5f5f5' },
  center:       { flex:1, justifyContent:'center', alignItems:'center' },
  header:       { padding:32, alignItems:'center' },
  avatarCircle: { width:80, height:80, borderRadius:40, backgroundColor:'rgba(255,255,255,0.25)',
                  justifyContent:'center', alignItems:'center', marginBottom:12 },
  avatarInitial:{ fontSize:36, fontWeight:'800', color:'#fff' },
  username:     { fontSize:22, fontWeight:'800', color:'#fff' },
  email:        { fontSize:13, color:'rgba(255,255,255,0.7)', marginTop:3 },
  badgeRow:     { flexDirection:'row', gap:8, marginTop:10 },
  badge:        { flexDirection:'row', alignItems:'center', borderRadius:100, paddingHorizontal:12, paddingVertical:4 },
  badgeTxt:     { fontSize:12, color:'#fff', fontWeight:'600' },
  card:         { backgroundColor:'#fff', borderRadius:16, margin:16, marginBottom:0, padding:16, elevation:2 },
  cardTitle:    { fontSize:15, fontWeight:'700', color:'#111', marginBottom:14 },
  row:          { flexDirection:'row', alignItems:'center', paddingVertical:10, borderBottomWidth:1, borderBottomColor:'#f5f5f5' },
  rowLabel:     { fontSize:12, color:'#999' },
  rowValue:     { fontSize:14, fontWeight:'600', color:'#333', marginTop:2 },
  actionBtn:    { flexDirection:'row', alignItems:'center', gap:10, paddingVertical:14, borderBottomWidth:1, borderBottomColor:'#f5f5f5' },
  actionTxt:    { fontSize:15, fontWeight:'600' },
  logoutBtn:    { flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8,
                  margin:16, padding:16, borderRadius:14, borderWidth:1,
                  borderColor:'#FCA5A5', backgroundColor:'#FFF5F5' },
  logoutTxt:    { fontSize:16, color:'#EF4444', fontWeight:'700' },
});
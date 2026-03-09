// frontend/screens/auth/RegisterScreen.jsx
import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet,
         Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useAuth } from '../../services/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ 
    username:'', email:'', password:'', confirm:'', full_name:'', phone:'' 
  });
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!form.username||!form.email||!form.password) 
      return Alert.alert('ข้อผิดพลาด','กรอกข้อมูลที่จำเป็น');
    if (form.password!==form.confirm) 
      return Alert.alert('ข้อผิดพลาด','รหัสผ่านไม่ตรงกัน');
    if (form.password.length<6)   
      return Alert.alert('ข้อผิดพลาด','รหัสผ่านอย่างน้อย 6 ตัว');
    
    try {
      setLoading(true);
      await register({ 
        username: form.username, 
        email: form.email, 
        password: form.password, 
        full_name: form.full_name, 
        phone: form.phone 
      });
    } catch (e) { 
      Alert.alert('สมัครไม่สำเร็จ', e.message); 
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={s.root} 
      contentContainerStyle={s.scroll}
      keyboardShouldPersistTaps="handled"
    >
      <View style={s.hdr}>
        <Text style={s.emoji}>🌿</Text>
        <Text style={s.title}>สมัครสมาชิก</Text>
        <Text style={s.sub}>AgriGuard — เริ่มต้นจัดการฟาร์ม</Text>
      </View>

      <View style={s.card}>
        <Text style={s.label}>Username *</Text>
        <TextInput 
          style={s.input} 
          value={form.username}
          onChangeText={(v) => setForm({...form, username: v})}
          placeholder="เช่น farmer01"
          placeholderTextColor="#999"
          autoCapitalize="none"
        />

        <Text style={s.label}>Email *</Text>
        <TextInput 
          style={s.input} 
          value={form.email}
          onChangeText={(v) => setForm({...form, email: v})}
          placeholder="email@example.com"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={s.label}>ชื่อ-นามสกุล</Text>
        <TextInput 
          style={s.input} 
          value={form.full_name}
          onChangeText={(v) => setForm({...form, full_name: v})}
          placeholder="ชื่อจริง"
          placeholderTextColor="#999"
        />

        <Text style={s.label}>เบอร์โทร</Text>
        <TextInput 
          style={s.input} 
          value={form.phone}
          onChangeText={(v) => setForm({...form, phone: v})}
          placeholder="08x-xxx-xxxx"
          placeholderTextColor="#999"
          keyboardType="phone-pad"
        />

        <Text style={s.label}>รหัสผ่าน *</Text>
        <TextInput 
          style={s.input} 
          value={form.password}
          onChangeText={(v) => setForm({...form, password: v})}
          placeholder="อย่างน้อย 6 ตัว"
          placeholderTextColor="#999"
          secureTextEntry={true}
        />

        <Text style={s.label}>ยืนยันรหัสผ่าน *</Text>
        <TextInput 
          style={s.input} 
          value={form.confirm}
          onChangeText={(v) => setForm({...form, confirm: v})}
          placeholder="พิมพ์อีกครั้ง"
          placeholderTextColor="#999"
          secureTextEntry={true}
        />

        <TouchableOpacity 
          style={[s.btn, loading && s.btnOff]} 
          onPress={handle} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={s.btnTxt}>สมัครสมาชิก</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          disabled={loading}
          style={s.back}
        >
          <Text style={s.backTxt}>← กลับไปเข้าสู่ระบบ</Text>
        </TouchableOpacity>
      </View>

      <View style={s.spacer} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root:    { flex:1, backgroundColor:'#f0f4f0' },
  scroll:  { flexGrow:1, padding:24, paddingTop:20 },
  hdr:     { alignItems:'center', marginBottom:24, marginTop:16 },
  emoji:   { fontSize:48, marginBottom:6 },
  title:   { fontSize:26, fontWeight:'800', color:'#2E7D32' },
  sub:     { fontSize:13, color:'#66BB6A', marginTop:4 },
  card:    { backgroundColor:'#fff', borderRadius:20, padding:22, elevation:3, marginBottom:20 },
  label:   { fontSize:13, fontWeight:'600', color:'#333', marginBottom:6, marginTop:12 },
  input:   { 
    backgroundColor:'#f5f5f5',
    borderRadius:10,
    padding:14,
    fontSize:15,
    borderWidth:1,
    borderColor:'#e0e0e0',
    color:'#333'
  },
  btn:     { backgroundColor:'#4CAF50', borderRadius:12, padding:15, alignItems:'center', marginTop:24, elevation:2 },
  btnOff:  { opacity:0.5 },
  btnTxt:  { color:'#fff', fontSize:16, fontWeight:'700' },
  back:    { alignItems:'center', marginTop:18 },
  backTxt: { color:'#4CAF50', fontSize:14, fontWeight:'600' },
  spacer:  { height:40 },
});
// frontend/screens/auth/LoginScreen.jsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet,
         Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useAuth } from '../../services/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handle = async () => {
    if (!username.trim() || !password)
      return Alert.alert('ข้อผิดพลาด','กรุณากรอก username และ password');
    try {
      setLoading(true);
      await login(username.trim(), password);
    } catch (e) {
      Alert.alert('เข้าสู่ระบบไม่สำเร็จ', e.message);
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.logo}>
          <Text style={s.logoEmoji}>🌿</Text>
          <Text style={s.logoName}>AgriGuard</Text>
          <Text style={s.logoSub}>ระบบจัดการศัตรูพืช MOA Rotation</Text>
        </View>

        <View style={s.card}>
          <Text style={s.title}>เข้าสู่ระบบ</Text>

          <Text style={s.label}>Username หรือ Email</Text>
          <TextInput style={s.input} value={username} onChangeText={setUsername}
            placeholder="username / email" autoCapitalize="none" />

          <Text style={s.label}>รหัสผ่าน</Text>
          <View style={s.row}>
            <TextInput style={[s.input,{flex:1,marginBottom:0}]} value={password}
              onChangeText={setPassword} placeholder="รหัสผ่าน"
              secureTextEntry={!showPass} />
            <TouchableOpacity onPress={()=>setShowPass(!showPass)} style={s.eye}>
              <Text style={{fontSize:20}}>{showPass?'🙈':'👁️'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[s.btn,loading&&s.btnOff]} onPress={handle} disabled={loading}>
            <Text style={s.btnTxt}>{loading?'กำลังเข้าสู่ระบบ...':'เข้าสู่ระบบ'}</Text>
          </TouchableOpacity>

          <View style={s.divRow}><View style={s.divLine}/><Text style={s.divTxt}>หรือ</Text><View style={s.divLine}/></View>

          <TouchableOpacity onPress={()=>navigation.navigate('Register')} style={s.link}>
            <Text style={s.linkTxt}>ยังไม่มีบัญชี? <Text style={{color:'#4CAF50',fontWeight:'700'}}>สมัครสมาชิก</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root:    {flex:1,backgroundColor:'#f0f4f0'},
  scroll:  {flexGrow:1,justifyContent:'center',padding:24},
  logo:    {alignItems:'center',marginBottom:32},
  logoEmoji:{fontSize:64,marginBottom:8},
  logoName: {fontSize:32,fontWeight:'800',color:'#2E7D32',letterSpacing:-1},
  logoSub:  {fontSize:13,color:'#66BB6A',marginTop:4,textAlign:'center'},
  card:    {backgroundColor:'#fff',borderRadius:20,padding:24,elevation:4,shadowColor:'#000',shadowOpacity:0.08,shadowRadius:12},
  title:   {fontSize:22,fontWeight:'700',color:'#1B5E20',marginBottom:20},
  label:   {fontSize:13,fontWeight:'600',color:'#333',marginBottom:6,marginTop:12},
  input:   {backgroundColor:'#f5f5f5',borderRadius:10,padding:13,fontSize:15,borderWidth:1,borderColor:'#e0e0e0',marginBottom:4},
  row:     {flexDirection:'row',alignItems:'center',gap:8,marginBottom:4},
  eye:     {padding:6},
  btn:     {backgroundColor:'#4CAF50',borderRadius:12,padding:15,alignItems:'center',marginTop:20},
  btnOff:  {opacity:0.5},
  btnTxt:  {color:'#fff',fontSize:16,fontWeight:'700'},
  divRow:  {flexDirection:'row',alignItems:'center',marginVertical:20},
  divLine: {flex:1,height:1,backgroundColor:'#e0e0e0'},
  divTxt:  {marginHorizontal:12,fontSize:13,color:'#999'},
  link:    {alignItems:'center'},
  linkTxt: {fontSize:14,color:'#666'},
});

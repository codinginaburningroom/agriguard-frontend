// frontend/App.jsx
import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './services/AuthContext';

// Auth
import LoginScreen    from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';

// Farm
import FarmListScreen   from './screens/farm/FarmListScreen';
import FarmDetailScreen from './screens/farm/FarmDetailScreen';
import PlotDetailScreen from './screens/farm/PlotDetailScreen';

// Recommendation
import RecommendationScreen from './screens/recommendation/RecommendationScreen';
import SprayLogScreen       from './screens/recommendation/SprayLogScreen';

// Other
import SearchScreen  from './screens/SearchScreen';
import GuideScreen   from './screens/GuideScreen';   // ✅ ใหม่ รวม Product + MOA + Target
import HistoryScreen from './screens/HistoryScreen';
import ProfileScreen from './screens/ProfileScreen';

// Admin
import AdminDashboardScreen  from './screens/admin/AdminDashboardScreen';
import AdminUsersScreen      from './screens/admin/AdminUsersScreen';
import AdminUserDetailScreen from './screens/admin/AdminUserDetailScreen';
import AdminLogsScreen       from './screens/admin/AdminLogsScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const G     = '#4CAF50';
const HDR   = { headerStyle:{ backgroundColor:'#fff' }, headerTintColor:'#333', headerTitleStyle:{ fontWeight:'700' } };

function FarmStack() {
  return (
    <Stack.Navigator screenOptions={HDR}>
      <Stack.Screen name="FarmList"       component={FarmListScreen}       options={{ title:'ฟาร์มของฉัน' }} />
      <Stack.Screen name="FarmDetail"     component={FarmDetailScreen}     options={{ title:'รายละเอียดฟาร์ม' }} />
      <Stack.Screen name="PlotDetail"     component={PlotDetailScreen}     options={{ title:'แปลงเพาะปลูก' }} />
      <Stack.Screen name="Recommendation" component={RecommendationScreen} options={{ headerShown:false }} />
      <Stack.Screen name="SprayLog"       component={SprayLogScreen}       options={{ headerShown:false }} />
    </Stack.Navigator>
  );
}

function SearchStack() {
  return (
    <Stack.Navigator screenOptions={HDR}>
      <Stack.Screen name="SearchHome" component={SearchScreen} options={{ title:'🔍 ค้นหา' }} />
    </Stack.Navigator>
  );
}

// ✅ GuideStack รวมเป็นหน้าเดียว — ลบ ProductList + MoAGuide ออก
function GuideStack() {
  return (
    <Stack.Navigator screenOptions={HDR}>
      <Stack.Screen name="GuideHome" component={GuideScreen} options={{ title:'คู่มือ' }} />
    </Stack.Navigator>
  );
}

function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={HDR}>
      <Stack.Screen name="HistoryHome" component={HistoryScreen} options={{ title:'ประวัติการพ่น' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={HDR}>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} options={{ title:'บัญชีของฉัน' }} />
    </Stack.Navigator>
  );
}

function AdminStack() {
  return (
    <Stack.Navigator screenOptions={HDR}>
      <Stack.Screen name="AdminDashboard"  component={AdminDashboardScreen}  options={{ title:'Admin Dashboard' }} />
      <Stack.Screen name="AdminUsers"      component={AdminUsersScreen}      options={{ title:'จัดการผู้ใช้' }} />
      <Stack.Screen name="AdminUserDetail" component={AdminUserDetailScreen} options={{ title:'ข้อมูลผู้ใช้' }} />
      <Stack.Screen name="AdminLogs"       component={AdminLogsScreen}       options={{ title:'ประวัติทั้งระบบ' }} />
    </Stack.Navigator>
  );
}

const TAB_ICONS = { Farms:'leaf', Search:'search', Guide:'book', History:'time', Profile:'person', Admin:'shield' };

function MainTabs() {
  const { isAdmin } = useAuth();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor:   G,
        tabBarInactiveTintColor: '#888',
        tabBarStyle:      { height:60, paddingBottom:6, borderTopColor:'#e8e8e8' },
        tabBarLabelStyle: { fontSize:11 },
        tabBarIcon: ({ color, size }) =>
          <Ionicons name={TAB_ICONS[route.name]||'circle'} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Farms"   component={FarmStack}    options={{ title:'ฟาร์ม' }} />
      <Tab.Screen name="Search"  component={SearchStack}  options={{ title:'ค้นหา' }} />
      <Tab.Screen name="Guide"   component={GuideStack}   options={{ title:'คู่มือ' }} />
      <Tab.Screen name="History" component={HistoryStack} options={{ title:'ประวัติ' }} />
      {isAdmin
        ? <Tab.Screen name="Admin"   component={AdminStack}   options={{ title:'Admin' }} />
        : <Tab.Screen name="Profile" component={ProfileStack} options={{ title:'บัญชี' }} />
      }
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown:false }}>
      <Stack.Screen name="Login"    component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function Root() {
  const { user, loading } = useAuth();
  if (loading) return (
    <View style={{ flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'#f5f5f5' }}>
      <ActivityIndicator size="large" color={G} />
    </View>
  );
  return user ? <MainTabs /> : <AuthStack />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AuthProvider>
          <NavigationContainer>
            <Root />
          </NavigationContainer>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
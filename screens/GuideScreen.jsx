// frontend/screens/GuideScreen.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, FlatList, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator, Modal, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getAllProducts, getAllMoAGroups, getAllTargets, getProductsForTarget } from '../services/api';

// ── Constants ────────────────────────────────────────────────
const P_COLOR  = { insecticide:'#E74C3C', fungicide:'#27AE60', acaricide:'#F39C12', herbicide:'#8E44AD' };
const T_COLOR  = { insect:'#E74C3C', disease:'#27AE60', mite:'#F39C12' };
const R_COLOR  = { high:'#EF4444', medium:'#F59E0B', low:'#10B981' };
const R_LABEL  = { high:'สูง', medium:'กลาง', low:'ต่ำ' };
const R_DESC   = {
  high:   'ดื้อยาได้ง่าย ควรหมุนเวียน MOA ทุกครั้ง',
  medium: 'ความเสี่ยงปานกลาง หมุนเวียนทุก 2-3 ครั้ง',
  low:    'ความเสี่ยงต่ำ แต่ยังควรหมุนเวียน',
};
const TABS = [
  { key:'products', label:'สารทั้งหมด',   icon:'flask' },
  { key:'moa',      label:'MOA คืออะไร',  icon:'sync' },
  { key:'targets',  label:'แมลง/โรค',     icon:'bug' },
];

// ── Main Screen ──────────────────────────────────────────────
export default function GuideScreen() {
  const [activeTab, setActiveTab] = useState('products');
  const [products,  setProducts]  = useState([]);
  const [moaGroups, setMoaGroups] = useState([]);
  const [targets,   setTargets]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(null); // { type, data }
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Promise.all([getAllProducts(), getAllMoAGroups(), getAllTargets()])
      .then(([p, m, t]) => {
        setProducts(p?.data || p || []);
        setMoaGroups(m?.data || m || []);
        setTargets(t?.data  || t || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const switchTab = (key) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue:0, duration:100, useNativeDriver:true }),
      Animated.timing(fadeAnim, { toValue:1, duration:200, useNativeDriver:true }),
    ]).start();
    setActiveTab(key);
  };

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator size="large" color="#4CAF50"/>
    </View>
  );

  return (
    <View style={s.root}>
      {/* Tab Bar */}
      <View style={s.tabBar}>
        {TABS.map(tab => (
          <TouchableOpacity key={tab.key} style={[s.tab, activeTab===tab.key && s.tabActive]}
            onPress={() => switchTab(tab.key)}>
            <Ionicons name={tab.icon} size={16}
              color={activeTab===tab.key ? '#4CAF50' : '#999'}/>
            <Text style={[s.tabTxt, activeTab===tab.key && s.tabTxtActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <Animated.View style={[{ flex:1 }, { opacity: fadeAnim }]}>
        {activeTab === 'products' && (
          <ProductsTab products={products} onPress={item => setModal({ type:'product', data:item })}/>
        )}
        {activeTab === 'moa' && (
          <MoATab moaGroups={moaGroups} onPress={item => setModal({ type:'moa', data:item })}/>
        )}
        {activeTab === 'targets' && (
          <TargetsTab targets={targets} onPress={item => setModal({ type:'target', data:item })}/>
        )}
      </Animated.View>

      {/* Detail Modals */}
      {modal?.type === 'product' && (
        <ProductModal item={modal.data} onClose={() => setModal(null)}/>
      )}
      {modal?.type === 'moa' && (
        <MoAModal item={modal.data} products={products} onClose={() => setModal(null)}/>
      )}
      {modal?.type === 'target' && (
        <TargetModal item={modal.data} onClose={() => setModal(null)}/>
      )}
    </View>
  );
}

// ── Products Tab ─────────────────────────────────────────────
function ProductsTab({ products, onPress }) {
  const [q,     setQ]     = useState('');
  const [typeF, setTypeF] = useState('all');
  const TYPES = [['all','ทั้งหมด'],['insecticide','แมลง'],['fungicide','เชื้อรา'],['acaricide','ไร']];

  const filtered = products.filter(p => {
    const matchQ = !q || p.product_name.includes(q) || (p.active_ingredient||'').includes(q);
    const matchT = typeF==='all' || p.product_type===typeF;
    return matchQ && matchT;
  });

  return (
    <View style={{ flex:1 }}>
      <View style={s.searchBar}>
        <Ionicons name="search" size={15} color="#999" style={{ marginRight:8 }}/>
        <TextInput style={s.searchInput} value={q} onChangeText={setQ}
          placeholder="ค้นหาสาร/ยี่ห้อ..."/>
      </View>
      <View style={s.chips}>
        {TYPES.map(([k,l]) => (
          <TouchableOpacity key={k} style={[s.chip, typeF===k && s.chipOn]} onPress={() => setTypeF(k)}>
            <Text style={[s.chipTxt, typeF===k && s.chipTxtOn]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList data={filtered} keyExtractor={i => String(i.product_id)}
        contentContainerStyle={{ padding:12 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => onPress(item)}>
            <View style={[s.typeIcon, { backgroundColor:(P_COLOR[item.product_type]||'#999')+'18' }]}>
              <Ionicons name="flask" size={20} color={P_COLOR[item.product_type]||'#999'}/>
            </View>
            <View style={{ flex:1 }}>
              <Text style={s.cardName}>{item.product_name}</Text>
              <Text style={s.cardSub}>⚗️ {item.active_ingredient}</Text>
              <Text style={s.cardMeta}>{item.company}</Text>
            </View>
            <View style={{ alignItems:'flex-end', gap:4 }}>
              <View style={s.moaBadge}>
                <Text style={s.moaBadgeTxt}>{item.moa_code}</Text>
              </View>
              <Text style={{ fontSize:11, color:'#D97706' }}>
                {item.phi_days ? `PHI ${item.phi_days}วัน` : ''}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ── MOA Tab ──────────────────────────────────────────────────
function MoATab({ moaGroups, onPress }) {
  const [filter, setFilter] = useState('all');
  const filtered = filter==='all' ? moaGroups : moaGroups.filter(g => g.classification_system===filter);

  return (
    <ScrollView contentContainerStyle={{ padding:16, paddingBottom:40 }}>
      {/* Hero explanation */}
      <View style={s.heroCard}>
        <Text style={s.heroTitle}>🔄 MOA Rotation คืออะไร?</Text>
        <Text style={s.heroBody}>
          <Text style={{ fontWeight:'700' }}>MOA (Mode of Action)</Text>
          {' '}คือกลไกการออกฤทธิ์ของสารเคมี ถ้าใช้ MOA กลุ่มเดิมซ้ำๆ แมลงและเชื้อราจะ{' '}
          <Text style={{ fontWeight:'700', color:'#DC2626' }}>ดื้อยา</Text>
          {' '}ได้เร็วขึ้น
        </Text>

        <View style={s.ruleBox}>
          <View style={s.ruleRow}>
            <View style={[s.ruleDot, { backgroundColor:'#EF4444' }]}/>
            <Text style={s.ruleTxt}>ไม่ใช้ MOA กลุ่มเดิมติดต่อกันเกิน 2-3 ครั้ง</Text>
          </View>
          <View style={s.ruleRow}>
            <View style={[s.ruleDot, { backgroundColor:'#4CAF50' }]}/>
            <Text style={s.ruleTxt}>สลับ MOA ต่างกลุ่มทุกครั้งที่พ่น</Text>
          </View>
          <View style={s.ruleRow}>
            <View style={[s.ruleDot, { backgroundColor:'#F59E0B' }]}/>
            <Text style={s.ruleTxt}>ให้ความสำคัญกับกลุ่ม resistance risk ต่ำ</Text>
          </View>
        </View>
      </View>

      {/* Risk legend */}
      <View style={s.legendRow}>
        {Object.entries(R_COLOR).map(([k, color]) => (
          <View key={k} style={s.legendItem}>
            <View style={[s.legendDot, { backgroundColor:color }]}/>
            <Text style={s.legendTxt}>ความเสี่ยง{R_LABEL[k]}</Text>
          </View>
        ))}
      </View>

      {/* Filter */}
      <View style={s.chips}>
        {[['all','ทั้งหมด'],['IRAC','IRAC (แมลง)'],['FRAC','FRAC (เชื้อรา)']].map(([k,l]) => (
          <TouchableOpacity key={k} style={[s.chip, filter===k && s.chipOn]} onPress={() => setFilter(k)}>
            <Text style={[s.chipTxt, filter===k && s.chipTxtOn]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* MOA Cards */}
      {filtered.map(g => (
        <TouchableOpacity key={g.moa_group_id} style={s.moaCard} onPress={() => onPress(g)}>
          <View style={[s.moaCodeBox, {
            backgroundColor: g.classification_system==='IRAC' ? '#E3F2FD' : '#F3E5F5'
          }]}>
            <Text style={[s.moaCode, {
              color: g.classification_system==='IRAC' ? '#1565C0' : '#6A1B9A'
            }]}>{g.moa_code}</Text>
            <Text style={[s.moaSystem, {
              color: g.classification_system==='IRAC' ? '#1565C0' : '#6A1B9A'
            }]}>{g.classification_system}</Text>
          </View>
          <View style={{ flex:1, marginLeft:12 }}>
            <Text style={s.cardName}>{g.moa_name_th}</Text>
            <Text style={s.cardSub}>{g.moa_name_en}</Text>
            <Text style={[s.riskDesc, { color: R_COLOR[g.resistance_risk] }]}>
              {R_DESC[g.resistance_risk]}
            </Text>
          </View>
          <View style={[s.riskPill, { backgroundColor: R_COLOR[g.resistance_risk]+'20' }]}>
            <View style={[s.riskDot, { backgroundColor: R_COLOR[g.resistance_risk] }]}/>
            <Text style={[s.riskPillTxt, { color: R_COLOR[g.resistance_risk] }]}>
              {R_LABEL[g.resistance_risk]}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// ── Targets Tab ──────────────────────────────────────────────
function TargetsTab({ targets, onPress }) {
  const [q,     setQ]     = useState('');
  const [typeF, setTypeF] = useState('all');
  const TYPES = [['all','ทั้งหมด'],['insect','แมลง'],['disease','โรค'],['mite','ไร']];

  const filtered = targets.filter(t => {
    const matchQ = !q || t.target_name_th.includes(q) || (t.target_name_en||'').toLowerCase().includes(q.toLowerCase());
    const matchT = typeF==='all' || t.target_type===typeF;
    return matchQ && matchT;
  });

  return (
    <View style={{ flex:1 }}>
      <View style={s.searchBar}>
        <Ionicons name="search" size={15} color="#999" style={{ marginRight:8 }}/>
        <TextInput style={s.searchInput} value={q} onChangeText={setQ}
          placeholder="ค้นหาแมลง/โรค..."/>
      </View>
      <View style={s.chips}>
        {TYPES.map(([k,l]) => (
          <TouchableOpacity key={k} style={[s.chip, typeF===k && s.chipOn]} onPress={() => setTypeF(k)}>
            <Text style={[s.chipTxt, typeF===k && s.chipTxtOn]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList data={filtered} keyExtractor={i => String(i.target_id)}
        contentContainerStyle={{ padding:12 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => onPress(item)}>
            <View style={[s.typeIcon, { backgroundColor:(T_COLOR[item.target_type]||'#999')+'18' }]}>
              <Ionicons
                name={item.target_type==='disease' ? 'leaf' : 'bug'}
                size={20} color={T_COLOR[item.target_type]||'#999'}
              />
            </View>
            <View style={{ flex:1 }}>
              <Text style={s.cardName}>{item.target_name_th}</Text>
              <Text style={s.cardSub}>{item.target_name_en}</Text>
              {item.scientific_name &&
                <Text style={s.cardItalic}>{item.scientific_name}</Text>}
            </View>
            <View style={[s.typeBadge, { backgroundColor: T_COLOR[item.target_type]||'#999' }]}>
              <Text style={s.typeBadgeTxt}>
                {{ insect:'แมลง', disease:'โรค', mite:'ไร' }[item.target_type]||'-'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ── Product Detail Modal ─────────────────────────────────────
function ProductModal({ item, onClose }) {
  return (
    <Modal visible transparent animationType="slide">
      <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={onClose}/>
      <View style={s.sheet}>
        <View style={s.sheetHandle}/>
        <ScrollView>
          <View style={[s.sheetHdr, { backgroundColor:(P_COLOR[item.product_type]||'#999')+'18' }]}>
            <Ionicons name="flask" size={32} color={P_COLOR[item.product_type]||'#999'}/>
            <Text style={s.sheetTitle}>{item.product_name}</Text>
            <Text style={s.sheetSub}>{item.company}</Text>
          </View>
          <View style={s.detailGrid}>
            <DetailRow label="สารสามัญ"       value={item.active_ingredient}/>
            <DetailRow label="ความเข้มข้น"    value={item.concentration}/>
            <DetailRow label="กลุ่ม MOA"       value={item.moa_code}/>
            <DetailRow label="อัตราแนะนำ"
              value={`${item.recommended_rate_min}–${item.recommended_rate_max} ${item.rate_unit}`}/>
            <DetailRow label="PHI (วันก่อนเก็บเกี่ยว)" value={item.phi_days ? `${item.phi_days} วัน` : '-'}/>
          </View>
        </ScrollView>
        <TouchableOpacity style={s.closeBtn} onPress={onClose}>
          <Text style={s.closeBtnTxt}>ปิด</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// ── MOA Detail Modal ─────────────────────────────────────────
function MoAModal({ item, products, onClose }) {
  const relatedProducts = products.filter(p => p.moa_code === item.moa_code);
  const isIRAC = item.classification_system === 'IRAC';

  return (
    <Modal visible transparent animationType="slide">
      <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={onClose}/>
      <View style={s.sheet}>
        <View style={s.sheetHandle}/>
        <ScrollView>
          <View style={[s.sheetHdr, { backgroundColor: isIRAC ? '#E3F2FD' : '#F3E5F5' }]}>
            <Text style={[s.moaCodeLarge, { color: isIRAC ? '#1565C0' : '#6A1B9A' }]}>
              {item.moa_code}
            </Text>
            <Text style={s.sheetTitle}>{item.moa_name_th}</Text>
            <Text style={s.sheetSub}>{item.moa_name_en}</Text>
          </View>
          <View style={s.detailGrid}>
            <DetailRow label="ระบบจำแนก"        value={item.classification_system}/>
            <DetailRow label="ความเสี่ยงดื้อยา"  value={`${R_LABEL[item.resistance_risk]} — ${R_DESC[item.resistance_risk]}`}/>
          </View>

          {relatedProducts.length > 0 && (
            <View style={{ paddingHorizontal:16, paddingBottom:8 }}>
              <Text style={s.relatedTitle}>🧪 สารในกลุ่มนี้ ({relatedProducts.length} รายการ)</Text>
              {relatedProducts.map(p => (
                <View key={p.product_id} style={s.relatedCard}>
                  <Text style={s.relatedName}>{p.product_name}</Text>
                  <Text style={s.relatedSub}>{p.active_ingredient} · {p.company}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
        <TouchableOpacity style={s.closeBtn} onPress={onClose}>
          <Text style={s.closeBtnTxt}>ปิด</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// ── Target Detail Modal ──────────────────────────────────────
function TargetModal({ item, onClose }) {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    getProductsForTarget(item.target_id)
      .then(d => setProducts(d?.data || d || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [item.target_id]);

  return (
    <Modal visible transparent animationType="slide">
      <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={onClose}/>
      <View style={s.sheet}>
        <View style={s.sheetHandle}/>
        <ScrollView>
          <View style={[s.sheetHdr, { backgroundColor:(T_COLOR[item.target_type]||'#999')+'18' }]}>
            <Ionicons
              name={item.target_type==='disease' ? 'leaf' : 'bug'}
              size={32} color={T_COLOR[item.target_type]||'#999'}
            />
            <Text style={s.sheetTitle}>{item.target_name_th}</Text>
            <Text style={s.sheetSub}>{item.target_name_en}</Text>
            {item.scientific_name &&
              <Text style={s.cardItalic}>{item.scientific_name}</Text>}
          </View>

          {item.description && (
            <View style={s.descBox}>
              <Text style={s.descTxt}>{item.description}</Text>
            </View>
          )}

          <View style={{ paddingHorizontal:16, paddingBottom:8 }}>
            <Text style={s.relatedTitle}>🧪 สารที่ใช้ได้</Text>
            {loading ? (
              <ActivityIndicator color="#4CAF50" style={{ margin:12 }}/>
            ) : products.length === 0 ? (
              <Text style={{ color:'#999', fontSize:13 }}>ไม่มีข้อมูลสาร</Text>
            ) : products.map(p => (
              <View key={p.product_id} style={s.relatedCard}>
                <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                  <Text style={s.relatedName}>{p.product_name}</Text>
                  <View style={s.moaBadge}>
                    <Text style={s.moaBadgeTxt}>{p.moa_code}</Text>
                  </View>
                </View>
                <Text style={s.relatedSub}>{p.active_ingredient} · {p.company}</Text>
                {/* Efficacy dots */}
                {p.efficacy_rating && (
                  <View style={{ flexDirection:'row', gap:3, marginTop:4 }}>
                    {[1,2,3,4,5].map(n => (
                      <View key={n} style={[s.effDot, {
                        backgroundColor: n <= p.efficacy_rating ? '#4CAF50' : '#e0e0e0'
                      }]}/>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        </ScrollView>
        <TouchableOpacity style={s.closeBtn} onPress={onClose}>
          <Text style={s.closeBtnTxt}>ปิด</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// ── Helper ───────────────────────────────────────────────────
const DetailRow = ({ label, value }) => (
  <View style={s.detailRow}>
    <Text style={s.detailLabel}>{label}</Text>
    <Text style={s.detailValue}>{value || '-'}</Text>
  </View>
);

// ── Styles ───────────────────────────────────────────────────
const s = StyleSheet.create({
  root:         { flex:1, backgroundColor:'#f5f5f5' },
  center:       { flex:1, justifyContent:'center', alignItems:'center' },
  // Tab bar
  tabBar:       { flexDirection:'row', backgroundColor:'#fff', borderBottomWidth:1, borderBottomColor:'#e8e8e8', elevation:2 },
  tab:          { flex:1, alignItems:'center', justifyContent:'center', paddingVertical:10, gap:3, borderBottomWidth:2, borderBottomColor:'transparent' },
  tabActive:    { borderBottomColor:'#4CAF50' },
  tabTxt:       { fontSize:11, color:'#999', fontWeight:'500' },
  tabTxtActive: { color:'#4CAF50', fontWeight:'700' },
  // Search
  searchBar:    { flexDirection:'row', alignItems:'center', backgroundColor:'#fff', margin:12, marginBottom:6,
                  borderRadius:12, paddingHorizontal:12, elevation:2, borderWidth:1, borderColor:'#e0e0e0' },
  searchInput:  { flex:1, paddingVertical:11, fontSize:14 },
  // Chips
  chips:        { flexDirection:'row', paddingHorizontal:12, gap:8, marginBottom:8 },
  chip:         { paddingHorizontal:14, paddingVertical:7, borderRadius:100, backgroundColor:'#fff', borderWidth:1, borderColor:'#ddd' },
  chipOn:       { backgroundColor:'#4CAF50', borderColor:'#4CAF50' },
  chipTxt:      { fontSize:12, color:'#555' },
  chipTxtOn:    { color:'#fff', fontWeight:'700' },
  // Cards
  card:         { backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:8, flexDirection:'row', alignItems:'center', elevation:1 },
  typeIcon:     { width:42, height:42, borderRadius:10, justifyContent:'center', alignItems:'center', marginRight:12 },
  cardName:     { fontSize:14, fontWeight:'700', color:'#111', marginBottom:2 },
  cardSub:      { fontSize:12, color:'#666' },
  cardMeta:     { fontSize:11, color:'#999', marginTop:1 },
  cardItalic:   { fontSize:11, color:'#999', fontStyle:'italic', marginTop:1 },
  // MOA specific
  moaBadge:     { backgroundColor:'#1565C0', borderRadius:8, paddingHorizontal:8, paddingVertical:3 },
  moaBadgeTxt:  { color:'#fff', fontWeight:'800', fontSize:12 },
  moaCard:      { backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:8, flexDirection:'row', alignItems:'center', elevation:1 },
  moaCodeBox:   { width:60, height:60, borderRadius:14, justifyContent:'center', alignItems:'center' },
  moaCode:      { fontSize:17, fontWeight:'800' },
  moaSystem:    { fontSize:9, fontWeight:'700', marginTop:1 },
  riskDesc:     { fontSize:11, marginTop:3 },
  riskPill:     { flexDirection:'row', alignItems:'center', gap:4, borderRadius:100, paddingHorizontal:8, paddingVertical:4 },
  riskDot:      { width:6, height:6, borderRadius:3 },
  riskPillTxt:  { fontSize:11, fontWeight:'700' },
  typeBadge:    { borderRadius:8, paddingHorizontal:8, paddingVertical:3 },
  typeBadgeTxt: { fontSize:11, color:'#fff', fontWeight:'700' },
  // MOA Hero
  heroCard:     { backgroundColor:'#E8F5E9', borderRadius:16, padding:16, marginBottom:14, borderLeftWidth:4, borderLeftColor:'#4CAF50' },
  heroTitle:    { fontSize:17, fontWeight:'800', color:'#1B5E20', marginBottom:8 },
  heroBody:     { fontSize:13, color:'#2E7D32', lineHeight:20 },
  ruleBox:      { marginTop:12, gap:6 },
  ruleRow:      { flexDirection:'row', alignItems:'center', gap:8 },
  ruleDot:      { width:8, height:8, borderRadius:4 },
  ruleTxt:      { fontSize:13, color:'#333' },
  legendRow:    { flexDirection:'row', justifyContent:'space-between', marginBottom:14 },
  legendItem:   { flexDirection:'row', alignItems:'center', gap:5 },
  legendDot:    { width:10, height:10, borderRadius:5 },
  legendTxt:    { fontSize:11, color:'#555' },
  // Modal
  overlay:      { flex:1, backgroundColor:'rgba(0,0,0,0.4)' },
  sheet:        { backgroundColor:'#fff', borderTopLeftRadius:24, borderTopRightRadius:24, maxHeight:'80%', paddingBottom:20 },
  sheetHandle:  { width:36, height:4, backgroundColor:'#e0e0e0', borderRadius:2, alignSelf:'center', margin:10 },
  sheetHdr:     { alignItems:'center', padding:20, gap:6 },
  sheetTitle:   { fontSize:18, fontWeight:'800', color:'#111', textAlign:'center' },
  sheetSub:     { fontSize:13, color:'#666', textAlign:'center' },
  moaCodeLarge: { fontSize:36, fontWeight:'900' },
  detailGrid:   { padding:16, gap:0 },
  detailRow:    { flexDirection:'row', justifyContent:'space-between', paddingVertical:10, borderBottomWidth:1, borderBottomColor:'#f0f0f0' },
  detailLabel:  { fontSize:13, color:'#666' },
  detailValue:  { fontSize:13, fontWeight:'600', color:'#111', flex:1, textAlign:'right' },
  relatedTitle: { fontSize:14, fontWeight:'700', color:'#333', marginBottom:10 },
  relatedCard:  { backgroundColor:'#f8f8f8', borderRadius:10, padding:12, marginBottom:6 },
  relatedName:  { fontSize:13, fontWeight:'700', color:'#111' },
  relatedSub:   { fontSize:12, color:'#666', marginTop:2 },
  descBox:      { backgroundColor:'#FFF8E1', margin:16, borderRadius:12, padding:12, borderLeftWidth:3, borderLeftColor:'#F59E0B' },
  descTxt:      { fontSize:13, color:'#333', lineHeight:20 },
  effDot:       { width:8, height:8, borderRadius:4 },
  closeBtn:     { margin:16, marginTop:8, backgroundColor:'#4CAF50', borderRadius:14, padding:14, alignItems:'center' },
  closeBtnTxt:  { color:'#fff', fontWeight:'700', fontSize:15 },
});
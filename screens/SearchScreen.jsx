// frontend/screens/SearchScreen.jsx
import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, TextInput, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { searchAll } from '../services/api';

const T_COLOR = { insect:'#E74C3C', disease:'#27AE60', mite:'#F39C12' };
const P_COLOR = { insecticide:'#E74C3C', fungicide:'#27AE60', acaricide:'#F39C12' };
const R_COLOR = { high:'#EF4444', medium:'#F59E0B', low:'#10B981' };
const R_LABEL = { high:'ดื้อยาสูง', medium:'ดื้อยากลาง', low:'ดื้อยาต่ำ' };

const QUICK = [
  { label:'เพลี้ย',   icon:'bug'   },
  { label:'หนอน',    icon:'bug'   },
  { label:'ไรแดง',   icon:'bug'   },
  { label:'ราแป้ง',  icon:'leaf'  },
  { label:'Coragen',  icon:'flask' },
  { label:'Vertimec', icon:'flask' },
];

// ── Risk Badge: จุด + label ──────────────────────────────────
function RiskBadge({ risk }) {
  const color = R_COLOR[risk] || '#999';
  const label = R_LABEL[risk] || '';
  if (!label) return null;
  return (
    <View style={[rb.wrap, { backgroundColor: color + '18', borderColor: color + '50' }]}>
      <View style={[rb.dot, { backgroundColor: color }]}/>
      <Text style={[rb.label, { color }]}>{label}</Text>
    </View>
  );
}
const rb = StyleSheet.create({
  wrap:  { flexDirection:'row', alignItems:'center', borderRadius:100,
           paddingHorizontal:7, paddingVertical:3, borderWidth:1, gap:4 },
  dot:   { width:7, height:7, borderRadius:3.5 },
  label: { fontSize:10, fontWeight:'700' },
});

export default function SearchScreen() {
  const [q,        setQ]        = useState('');
  const [type,     setType]     = useState('all');
  const [res,      setRes]      = useState({ pests:[], products:[] });
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const debounceTimer = useRef(null);

  const doSearch = useCallback(async (qv, tv) => {
    if (!qv || !qv.trim()) {
      setSearched(false);
      setRes({ pests:[], products:[] });
      return;
    }
    try {
      setLoading(true);
      setSearched(true);
      const d = await searchAll(qv.trim(), tv);
      setRes(d?.data || d || { pests:[], products:[] });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  const handleSearch = useCallback((text) => {
    setQ(text);
    
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    
    if (!text.trim()) {
      setSearched(false);
      setRes({ pests:[], products:[] });
      return;
    }
    
    debounceTimer.current = setTimeout(() => {
      doSearch(text, type);
    }, 500);
  }, [type, doSearch]);

  const quickSearch = (label) => { handleSearch(label); };
  const clearSearch = () => { handleSearch(''); };

  const pests    = res.pests    || [];
  const products = res.products || [];

  const items = [
    ...(pests.length    > 0 ? [{ _section:`🐛 แมลง/โรค (${pests.length})` }]    : []),
    ...pests.map(p => ({ ...p, _t:'pest' })),
    ...(products.length > 0 ? [{ _section:`🧪 สาร/ยี่ห้อ (${products.length})` }] : []),
    ...products.map(p => ({ ...p, _t:'prod' })),
  ];

  return (
    <View style={s.root}>

      {/* ── Search header ── */}
      <View style={s.searchWrap}>
        <View style={s.searchBar}>
          <Ionicons name="search" size={18} color="#4CAF50" style={{ marginRight:8}}/>
          <TextInput
            style={s.input}
            value={q}
            onChangeText={handleSearch}
            placeholder="ค้นหาแมลง, สาร, ยี่ห้อ..."
            returnKeyType="search"
            clearButtonMode="never"
          />
          {loading
            ? <ActivityIndicator size="small" color="#4CAF50"/>
            : q.length > 0 &&
              <TouchableOpacity onPress={clearSearch} hitSlop={{ top:8, bottom:8, left:8, right:8 }}>
                <Ionicons name="close-circle" size={18} color="#ccc"/>
              </TouchableOpacity>
          }
        </View>

        {/* Type filter */}
        <View style={s.chips}>
          {[['all','ทั้งหมด'],['pest','🐛 แมลง/โรค'],['product','🧪 สาร']].map(([k,l]) => (
            <TouchableOpacity key={k} style={[s.chip, type===k && s.chipOn]}
              onPress={() => { 
                setType(k); 
                if (q.trim()) {
                  setTimeout(() => doSearch(q, k), 0);
                }
              }}>
              <Text style={[s.chipTxt, type===k && s.chipTxtOn]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Risk legend — แสดงเฉพาะตอนดู product */}
        {(type === 'all' || type === 'product') && (
          <View style={s.legendRow}>
            <Text style={s.legendTitle}>ความเสี่ยงดื้อยา:</Text>
            {['low','medium','high'].map(r => (
              <View key={r} style={s.legendItem}>
                <View style={[s.legendDot, { backgroundColor: R_COLOR[r] }]}/>
                <Text style={[s.legendLabel, { color: R_COLOR[r] }]}>{R_LABEL[r]}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ── Intro / empty ── */}
      {!searched && (
        <View style={s.empty}>
          <View style={s.emptyIconWrap}>
            <Ionicons name="search" size={36} color="#4CAF50"/>
          </View>
          <Text style={s.emptyT}>ค้นหาข้อมูลศัตรูพืชและสารเคมี</Text>
          <Text style={s.emptySub}>
            ค้นหาแมลง → เจอสารที่ใช้ได้{'\n'}ค้นหาสาร → เจอแมลงที่ครอบคลุม
          </Text>
          <View style={s.quickRow}>
            {QUICK.map(({ label, icon }) => (
              <TouchableOpacity key={label} style={s.quickChip} onPress={() => quickSearch(label)}>
                <Ionicons name={icon} size={12} color="#4CAF50"/>
                <Text style={s.quickTxt}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* ── Loading ── */}
      {searched && loading && (
        <View style={s.empty}>
          <ActivityIndicator size="large" color="#4CAF50"/>
          <Text style={[s.emptySub, { marginTop:12 }]}>กำลังค้นหา...</Text>
        </View>
      )}

      {/* ── No results ── */}
      {searched && !loading && items.length === 0 && (
        <View style={s.empty}>
          <Text style={{ fontSize:40, marginBottom:10 }}>😕</Text>
          <Text style={s.emptyT}>ไม่พบผลการค้นหา</Text>
          <Text style={s.emptySub}>ลองใช้คำค้นอื่น เช่น ชื่อภาษาอังกฤษ</Text>
        </View>
      )}

      {/* ── Results ── */}
      {searched && !loading && items.length > 0 && (
        <Animated.View style={{ flex:1, opacity: fadeAnim }}>
          <FlatList
            data={items}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            scrollEnabled={true}
            keyExtractor={(item, i) =>
              item._section    ? `sec-${i}`
              : item._t==='pest' ? `pest-${item.target_id}`
              : `prod-${item.product_id}`
            }
            contentContainerStyle={{ padding:12, paddingBottom:24 }}
            renderItem={({ item }) => {
              if (item._section) return <Text style={s.sectionHdr}>{item._section}</Text>;
              if (item._t === 'pest') return <PestCard item={item}/>;
              return <ProductCard item={item}/>;
            }}
          />
        </Animated.View>
      )}
    </View>
  );
}

// ── Pest Card ────────────────────────────────────────────────
function PestCard({ item }) {
  const [expanded, setExpanded] = useState(false);
  const products = item.products || [];

  return (
    <TouchableOpacity style={s.card} onPress={() => setExpanded(e => !e)} activeOpacity={0.85}>
      <View style={s.cardRow}>
        <View style={[s.typeIcon, { backgroundColor:(T_COLOR[item.target_type]||'#999')+'18' }]}>
          <Ionicons
            name={item.target_type === 'disease' ? 'leaf' : 'bug'}
            size={20} color={T_COLOR[item.target_type]||'#999'}
          />
        </View>
        <View style={{ flex:1 }}>
          <Text style={s.cardName}>{item.target_name_th}</Text>
          <Text style={s.cardSub}>{item.target_name_en}</Text>
          {item.scientific_name
            ? <Text style={s.italic}>{item.scientific_name}</Text>
            : null}
        </View>
        <View style={s.cardMeta}>
          <View style={[s.typeBadge, { backgroundColor: T_COLOR[item.target_type]||'#999' }]}>
            <Text style={s.typeBadgeTxt}>
              {{ insect:'แมลง', disease:'โรค', mite:'ไร' }[item.target_type] || '-'}
            </Text>
          </View>
          {products.length > 0 &&
            <Text style={s.matchTxt}>{products.length} สาร</Text>}
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={14} color="#ccc"/>
        </View>
      </View>

      {expanded && products.length > 0 && (
        <View style={s.expandBox}>
          <Text style={s.expandTitle}>🧪 สารที่ใช้ได้:</Text>
          {products.map(p => (
            <View key={p.product_id} style={s.expandRow}>
              <View style={s.moaBadge}>
                <Text style={s.moaBadgeTxt}>{p.moa_code}</Text>
              </View>
              <View style={{ flex:1, marginLeft:8 }}>
                <Text style={s.expandName}>{p.product_name}</Text>
                <Text style={s.expandSub}>{p.active_ingredient}</Text>
              </View>
              <View style={{ flexDirection:'row', gap:2, alignItems:'center' }}>
                {[1,2,3,4,5].map(n => (
                  <View key={n} style={[s.effDot, {
                    backgroundColor: n <= (p.efficacy_rating||0) ? '#4CAF50' : '#e0e0e0'
                  }]}/>
                ))}
              </View>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

// ── Product Card ─────────────────────────────────────────────
function ProductCard({ item }) {
  const [expanded, setExpanded] = useState(false);
  const targets = item.targets || [];

  return (
    <TouchableOpacity style={s.card} onPress={() => setExpanded(e => !e)} activeOpacity={0.85}>
      <View style={s.cardRow}>
        <View style={[s.typeIcon, { backgroundColor:(P_COLOR[item.product_type]||'#999')+'18' }]}>
          <Ionicons name="flask" size={20} color={P_COLOR[item.product_type]||'#999'}/>
        </View>
        <View style={{ flex:1 }}>
          <Text style={s.cardName}>{item.product_name}</Text>
          <Text style={s.cardSub}>{item.company}</Text>
          <Text style={s.italic}>⚗️ {item.active_ingredient}</Text>
        </View>
        <View style={s.cardMeta}>
          <View style={s.moaBadge}>
            <Text style={s.moaBadgeTxt}>{item.moa_code}</Text>
          </View>
          <RiskBadge risk={item.resistance_risk}/>
          {targets.length > 0 &&
            <Text style={s.matchTxt}>{targets.length} แมลง</Text>}
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={14} color="#ccc"/>
        </View>
      </View>

      {expanded && targets.length > 0 && (
        <View style={s.expandBox}>
          <Text style={s.expandTitle}>🐛 แมลง/โรคที่ครอบคลุม:</Text>
          {targets.map(t => (
            <View key={t.target_id} style={s.expandRow}>
              <Ionicons
                name={t.target_type === 'disease' ? 'leaf' : 'bug'}
                size={13} color={T_COLOR[t.target_type]||'#999'}
              />
              <Text style={[s.expandName, { marginLeft:6, flex:1 }]}>{t.target_name_th}</Text>
              <Text style={s.expandSub}>{t.target_name_en}</Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

// ── Styles ───────────────────────────────────────────────────
const s = StyleSheet.create({
  root:         { flex:1, backgroundColor:'#f5f5f5' },

  // Header
  searchWrap:   { backgroundColor:'#fff', paddingTop:8, paddingBottom:6,
                  elevation:3, shadowColor:'#000', shadowOpacity:0.06, shadowRadius:6 },
  searchBar:    { flexDirection:'row', alignItems:'center', marginHorizontal:12, marginBottom:8,
                  backgroundColor:'#f5f5f5', borderRadius:14, paddingHorizontal:14,
                  borderWidth:1, borderColor:'#e0e0e0' },
  input:        { flex:1, paddingVertical:12, fontSize:15 },

  // Type filter
  chips:        { flexDirection:'row', paddingHorizontal:12, gap:8, marginBottom:6 },
  chip:         { paddingHorizontal:14, paddingVertical:6, borderRadius:100,
                  backgroundColor:'#f5f5f5', borderWidth:1, borderColor:'#ddd' },
  chipOn:       { backgroundColor:'#4CAF50', borderColor:'#4CAF50' },
  chipTxt:      { fontSize:12, color:'#555' },
  chipTxtOn:    { color:'#fff', fontWeight:'700' },

  // Risk legend
  legendRow:    { flexDirection:'row', alignItems:'center', paddingHorizontal:14,
                  paddingBottom:8, gap:10, flexWrap:'wrap' },
  legendTitle:  { fontSize:11, color:'#aaa', fontWeight:'600', marginRight:2 },
  legendItem:   { flexDirection:'row', alignItems:'center', gap:4 },
  legendDot:    { width:8, height:8, borderRadius:4 },
  legendLabel:  { fontSize:11, fontWeight:'700' },

  // Empty / intro
  empty:        { flex:1, justifyContent:'center', alignItems:'center', padding:40 },
  emptyIconWrap:{ width:32, height:32, borderRadius:36, backgroundColor:'#E8F5E9',
                  justifyContent:'center', alignItems:'center', marginBottom:16},
  emptyT:       { fontSize:17, fontWeight:'700', color:'#333', marginBottom:6, textAlign:'center' },
  emptySub:     { fontSize:13, color:'#999', textAlign:'center', lineHeight:20 },
  quickRow:     { flexDirection:'row', flexWrap:'wrap', gap:8, marginTop:20, justifyContent:'center' },
  quickChip:    { flexDirection:'row', alignItems:'center', gap:4, backgroundColor:'#E8F5E9',
                  borderRadius:100, paddingHorizontal:12, paddingVertical:6 },
  quickTxt:     { fontSize:13, color:'#2E7D32', fontWeight:'600' },

  // Section header
  sectionHdr:   { fontSize:13, fontWeight:'700', color:'#555',
                  marginBottom:8, marginTop:4, paddingLeft:2 },

  // Card
  card:         { backgroundColor:'#fff', borderRadius:24, padding:18,
                  marginHorizontal:8, marginBottom:14, elevation:3, overflow:'hidden' },
  cardRow:      { flexDirection:'row', alignItems:'flex-start', gap:14 },
  typeIcon:     { width:52, height:52, borderRadius:16, justifyContent:'center',
                  alignItems:'center', flexShrink:0 },
  cardName:     { fontSize:16, fontWeight:'700', color:'#111', marginBottom:6, flex:1 },
  cardSub:      { fontSize:13, color:'#888', marginBottom:3 },
  italic:       { fontSize:12, color:'#999', fontStyle:'italic', marginTop:2 },

  // Right meta column
  cardMeta:     { alignItems:'flex-end', gap:8, marginLeft:0, flexShrink:0 },
  typeBadge:    { borderRadius:8, paddingHorizontal:8, paddingVertical:3 },
  typeBadgeTxt: { fontSize:11, color:'#fff', fontWeight:'700' },
  matchTxt:     { fontSize:11, color:'#4CAF50', fontWeight:'600' },
  moaBadge:     { backgroundColor:'#1565C0', borderRadius:8, paddingHorizontal:8, paddingVertical:3 },
  moaBadgeTxt:  { color:'#fff', fontWeight:'800', fontSize:12 },

  // Expand section
  expandBox:    { marginTop:14, backgroundColor:'#f9f9f9', borderRadius:16, padding:12, gap:2 },
  expandTitle:  { fontSize:13, fontWeight:'700', color:'#333', marginBottom:6 },
  expandRow:    { flexDirection:'row', alignItems:'center', paddingVertical:6, gap:6,
                  borderBottomWidth:0.5, borderBottomColor:'#e8e8e8' },
  expandName:   { fontSize:13, fontWeight:'600', color:'#111' },
  expandSub:    { fontSize:12, color:'#999' },
  effDot:       { width:8, height:8, borderRadius:4 },
});
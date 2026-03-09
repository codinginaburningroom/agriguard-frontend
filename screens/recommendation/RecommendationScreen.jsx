// frontend/screens/recommendation/RecommendationScreen.jsx
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet,
         ActivityIndicator, Alert } from 'react-native';
// ✅ FIX: import SafeAreaView จาก react-native-safe-area-context ไม่ใช่ react-native
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getAllTargets, getMoAForTarget, getMoAUsageHistory,
         getIngredientsByMoA, getProductsByIngredient } from '../../services/api';

const STEPS = ['เลือกแมลง','เลือก MOA','เลือกสาร','เลือกยี่ห้อ'];
const RISK_COLOR = { high:'#EF4444', medium:'#F59E0B', low:'#10B981' };
const TYPE_COLOR = { insect:'#E74C3C', disease:'#27AE60', mite:'#F39C12' };

export default function RecommendationScreen({ route, navigation }) {
  const { plotCrop, plot, farm } = route.params;
  const [step, setStep]  = useState(0);
  const [loading, setLoading] = useState(false);

  // Data lists
  const [targets,     setTargets]     = useState([]);
  const [moaGroups,   setMoaGroups]   = useState({ recommended:[], avoid:[] });
  const [ingredients, setIngredients] = useState([]);
  const [products,    setProducts]    = useState([]);
  const [history,     setHistory]     = useState([]);

  // Selections
  const [selTarget,     setSelTarget]     = useState(null);
  const [selMoA,        setSelMoA]        = useState(null);
  const [selIngredient, setSelIngredient] = useState(null);

  // Step 0: load targets
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await getAllTargets();
        setTargets(data?.data || data || []);
      } catch (e) { Alert.alert('Error', e.message); }
      finally { setLoading(false); }
    })();
  }, []);

  // Step 1: load MOA + history after target selected
  const pickTarget = async (target) => {
    try {
      setLoading(true);
      setSelTarget(target);
      const [allMoA, hist] = await Promise.all([
        getMoAForTarget(target.target_id),
        getMoAUsageHistory(plotCrop.plot_crop_id, target.target_id, 3),
      ]);
      const allMoAList = allMoA?.data || allMoA || [];
      const histList   = hist?.data  || hist  || [];
      setHistory(histList);
      const usedCodes = [...new Set(histList.map(h => h.moa_code_snapshot))];
      setMoaGroups({
        recommended: allMoAList.filter(m => !usedCodes.includes(m.moa_code)),
        avoid:       allMoAList.filter(m =>  usedCodes.includes(m.moa_code)),
      });
      setStep(1);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  // Step 2: load ingredients after MOA selected
  const pickMoA = async (moa, isAvoid) => {
    if (isAvoid) {
      Alert.alert(
        '⚠️ คำเตือน MOA Rotation',
        `กลุ่ม ${moa.moa_code} ถูกใช้ใน 3 ครั้งล่าสุด การใช้ซ้ำอาจทำให้แมลงดื้อยาได้\n\nต้องการใช้ต่อหรือไม่?`,
        [
          { text: 'เลือกกลุ่มอื่น' },
          { text: 'ใช้ต่อ', style: 'destructive', onPress: () => _loadIngredients(moa) },
        ]
      );
    } else {
      await _loadIngredients(moa);
    }
  };

  const _loadIngredients = async (moa) => {
    try {
      setLoading(true);
      setSelMoA(moa);
      const data = await getIngredientsByMoA(moa.moa_code, selTarget.target_id);
      setIngredients(data?.data || data || []);
      setStep(2);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  // Step 3: load products after ingredient selected
  const pickIngredient = async (ingredient) => {
    try {
      setLoading(true);
      setSelIngredient(ingredient);
      const data = await getProductsByIngredient(ingredient.active_ingredient, selTarget.target_id);
      setProducts(data?.data || data || []);
      setStep(3);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  const pickProduct = (product) => {
    navigation.navigate('SprayLog', {
      plotCrop, plot, farm,
      target: selTarget, moa: selMoA, ingredient: selIngredient, product,
    });
  };

  // ── Step Bar ──────────────────────────────────────────────
  const StepBar = () => (
    <View style={s.stepBar}>
      {STEPS.map((label,i) => (
        <React.Fragment key={i}>
          <TouchableOpacity onPress={()=>{if(i<step)setStep(i)}} style={s.stepItem}>
            <View style={[s.stepCircle, i<=step && s.stepCircleActive, i<step && s.stepCircleDone]}>
              {i < step
                ? <Ionicons name="checkmark" size={14} color="#fff"/>
                : <Text style={[s.stepNum, i===step && s.stepNumActive]}>{i+1}</Text>
              }
            </View>
            <Text style={[s.stepLabel, i===step && s.stepLabelActive]} numberOfLines={1}>{label}</Text>
          </TouchableOpacity>
          {i < STEPS.length-1 && <View style={[s.stepLine, i<step && s.stepLineDone]}/>}
        </React.Fragment>
      ))}
    </View>
  );

  // ── Breadcrumb ────────────────────────────────────────────
  const Crumb = () => (
    <View style={s.crumb}>
      {selTarget     && <View style={s.crumbItem}><Text style={s.crumbText}>🐛 {selTarget.target_name_th}</Text></View>}
      {selMoA        && <View style={s.crumbItem}><Text style={s.crumbText}>🔬 MOA {selMoA.moa_code}</Text></View>}
      {selIngredient && <View style={s.crumbItem}><Text style={s.crumbText}>⚗️ {selIngredient.active_ingredient}</Text></View>}
    </View>
  );

  return (
    // ✅ FIX: edges={['top']} = SafeArea เฉพาะด้านบน (ไม่กระทบ bottom tab bar)
    <SafeAreaView style={s.root} edges={['top']}>

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={()=>navigation.goBack()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <Text style={s.headerTitle}>คำแนะนำ MOA Rotation</Text>
      </View>

      <StepBar/>
      {(selTarget||selMoA||selIngredient) && <Crumb/>}

      {loading ? (
        <View style={s.center}><ActivityIndicator size="large" color="#4CAF50"/></View>
      ) : (
        <ScrollView contentContainerStyle={s.content}>

          {/* ── STEP 0: Select Target ── */}
          {step===0 && (
            <>
              <Text style={s.stepTitle}>เลือกศัตรูพืชที่ต้องการกำจัด</Text>
              {targets.map(t=>(
                <TouchableOpacity key={t.target_id} style={s.card} onPress={()=>pickTarget(t)}>
                  <View style={[s.typeIcon,{backgroundColor:(TYPE_COLOR[t.target_type]||'#999')+'20'}]}>
                    <Ionicons name={t.target_type==='disease'?'leaf':'bug'} size={22} color={TYPE_COLOR[t.target_type]||'#999'}/>
                  </View>
                  <View style={s.cardInfo}>
                    <Text style={s.cardName}>{t.target_name_th}</Text>
                    {t.target_name_en && <Text style={s.cardSub}>{t.target_name_en}</Text>}
                  </View>
                  <View style={[s.typeBadge,{backgroundColor:TYPE_COLOR[t.target_type]||'#999'}]}>
                    <Text style={s.typeBadgeTxt}>{{insect:'แมลง',disease:'โรค',mite:'ไร'}[t.target_type]||'-'}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}

          {/* ── STEP 1: Select MOA ── */}
          {step===1 && (
            <>
              {history.length>0 && (
                <View style={s.histBox}>
                  <Text style={s.histTitle}>📋 ประวัติ 3 ครั้งล่าสุด</Text>
                  {history.map((h,i)=>(
                    <View key={i} style={s.histRow}>
                      <Text style={s.histDate}>{h.application_date}</Text>
                      <View style={s.histMoa}><Text style={s.histMoaTxt}>{h.moa_code_snapshot}</Text></View>
                      <Text style={s.histProd} numberOfLines={1}>{h.product_name_snapshot}</Text>
                    </View>
                  ))}
                </View>
              )}

              {moaGroups.recommended.length>0 && (
                <>
                  <View style={s.groupHdr}>
                    <View style={s.greenDot}/>
                    <Text style={s.groupTitle}>✅ แนะนำ — ไม่ได้ใช้ใน 3 ครั้งล่าสุด</Text>
                  </View>
                  {moaGroups.recommended.map(m=><MoACard key={m.moa_group_id} moa={m} onPress={()=>pickMoA(m,false)}/>)}
                </>
              )}

              {moaGroups.avoid.length>0 && (
                <>
                  <View style={s.groupHdr}>
                    <View style={s.redDot}/>
                    <Text style={s.groupTitle}>⚠️ ควรหลีกเลี่ยง — ใช้ล่าสุดแล้ว</Text>
                  </View>
                  {moaGroups.avoid.map(m=><MoACard key={m.moa_group_id} moa={m} onPress={()=>pickMoA(m,true)} warn/>)}
                </>
              )}
            </>
          )}

          {/* ── STEP 2: Select Ingredient ── */}
          {step===2 && (
            <>
              <Text style={s.stepTitle}>เลือกสารสามัญ (Active Ingredient)</Text>
              {ingredients.map((ing,i)=>(
                <TouchableOpacity key={i} style={s.card} onPress={()=>pickIngredient(ing)}>
                  <View style={[s.typeIcon,{backgroundColor:'#E3F2FD'}]}>
                    <Ionicons name="flask" size={22} color="#1565C0"/>
                  </View>
                  <View style={s.cardInfo}>
                    <Text style={s.cardName}>{ing.active_ingredient}</Text>
                    {ing.phi_days && <Text style={s.cardSub}>⏱ PHI {ing.phi_days} วัน</Text>}
                  </View>
                  {ing.efficacy && (
                    <View style={s.efficacyBar}>
                      {[1,2,3,4,5].map(n=>(
                        <View key={n} style={[s.efficacyDot,{backgroundColor:n<=Math.round(ing.efficacy)?'#4CAF50':'#ddd'}]}/>
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </>
          )}

          {/* ── STEP 3: Select Product ── */}
          {step===3 && (
            <>
              <Text style={s.stepTitle}>เลือกยี่ห้อยา</Text>
              {products.map(p=>(
                <TouchableOpacity key={p.product_id} style={s.card} onPress={()=>pickProduct(p)}>
                  <View style={[s.typeIcon,{backgroundColor:'#F3E5F5'}]}>
                    <Ionicons name="pricetag" size={22} color="#7B1FA2"/>
                  </View>
                  <View style={s.cardInfo}>
                    <Text style={s.cardName}>{p.product_name}</Text>
                    <Text style={s.cardSub}>{p.company}</Text>
                    <Text style={s.cardRate}>💧 {p.recommended_rate_min}–{p.recommended_rate_max} {p.rate_unit}</Text>
                  </View>
                  {p.phi_days && (
                    <View style={s.phiBox}>
                      <Text style={s.phiTxt}>PHI</Text>
                      <Text style={s.phiDays}>{p.phi_days}</Text>
                      <Text style={s.phiUnit}>วัน</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </>
          )}

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function MoACard({ moa, onPress, warn }) {
  return (
    <TouchableOpacity style={[s.moaCard, warn && s.moaCardWarn]} onPress={onPress}>
      <View style={[s.moaCode,{backgroundColor:warn?'#FEF2F2':'#E8F5E9'}]}>
        <Text style={[s.moaCodeTxt,{color:warn?'#DC2626':'#2E7D32'}]}>{moa.moa_code}</Text>
      </View>
      <View style={s.cardInfo}>
        <Text style={s.cardName}>{moa.moa_name_th}</Text>
        <Text style={s.cardSub}>{moa.moa_name_en}</Text>
      </View>
      <View style={[s.riskBadge,{backgroundColor:RISK_COLOR[moa.resistance_risk]||'#999'}]}>
        <Text style={s.riskTxt}>{{high:'สูง',medium:'กลาง',low:'ต่ำ'}[moa.resistance_risk]}</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  root:          { flex:1, backgroundColor:'#f5f5f5' },
  // ✅ FIX: ลบ paddingTop ออก เพราะ SafeAreaView จัดการให้แล้ว
  header:        { backgroundColor:'#2E7D32', padding:16, paddingTop:12, flexDirection:'row', alignItems:'center' },
  backBtn:       { marginRight:12, padding:4 },
  headerTitle:   { fontSize:18, fontWeight:'700', color:'#fff', flex:1 },
  stepBar:       { backgroundColor:'#fff', padding:16, flexDirection:'row', alignItems:'center', elevation:2 },
  stepItem:      { alignItems:'center', minWidth:60 },
  stepCircle:    { width:28, height:28, borderRadius:14, backgroundColor:'#e0e0e0', justifyContent:'center', alignItems:'center' },
  stepCircleActive: { backgroundColor:'#4CAF50' },
  stepCircleDone:   { backgroundColor:'#2E7D32' },
  stepNum:       { fontSize:13, fontWeight:'700', color:'#999' },
  stepNumActive: { color:'#fff' },
  stepLabel:     { fontSize:10, color:'#999', marginTop:4, textAlign:'center' },
  stepLabelActive: { color:'#4CAF50', fontWeight:'700' },
  stepLine:      { flex:1, height:2, backgroundColor:'#e0e0e0' },
  stepLineDone:  { backgroundColor:'#4CAF50' },
  crumb:         { flexDirection:'row', flexWrap:'wrap', gap:6, paddingHorizontal:16, paddingVertical:8, backgroundColor:'#fff', borderBottomWidth:1, borderBottomColor:'#f0f0f0' },
  crumbItem:     { backgroundColor:'#E8F5E9', borderRadius:100, paddingHorizontal:10, paddingVertical:4 },
  crumbText:     { fontSize:12, color:'#2E7D32', fontWeight:'600' },
  center:        { flex:1, justifyContent:'center', alignItems:'center' },
  content:       { padding:16, paddingBottom:40 },
  stepTitle:     { fontSize:16, fontWeight:'700', color:'#111', marginBottom:14 },
  card:          { backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:10, flexDirection:'row', alignItems:'center', elevation:2 },
  typeIcon:      { width:44, height:44, borderRadius:12, justifyContent:'center', alignItems:'center', marginRight:12 },
  cardInfo:      { flex:1 },
  cardName:      { fontSize:15, fontWeight:'700', color:'#111', marginBottom:2 },
  cardSub:       { fontSize:12, color:'#666' },
  cardRate:      { fontSize:12, color:'#1565C0', marginTop:2 },
  typeBadge:     { borderRadius:8, paddingHorizontal:8, paddingVertical:3 },
  typeBadgeTxt:  { fontSize:11, color:'#fff', fontWeight:'700' },
  histBox:       { backgroundColor:'#FFF8E1', borderRadius:12, padding:14, marginBottom:14, borderLeftWidth:4, borderLeftColor:'#F59E0B' },
  histTitle:     { fontSize:13, fontWeight:'700', color:'#B45309', marginBottom:8 },
  histRow:       { flexDirection:'row', alignItems:'center', gap:8, marginBottom:4 },
  histDate:      { fontSize:12, color:'#666', width:80 },
  histMoa:       { backgroundColor:'#FDE68A', borderRadius:6, paddingHorizontal:8, paddingVertical:2 },
  histMoaTxt:    { fontSize:12, fontWeight:'700', color:'#92400E' },
  histProd:      { fontSize:12, color:'#333', flex:1 },
  groupHdr:      { flexDirection:'row', alignItems:'center', gap:8, marginBottom:8, marginTop:6 },
  greenDot:      { width:8, height:8, borderRadius:4, backgroundColor:'#4CAF50' },
  redDot:        { width:8, height:8, borderRadius:4, backgroundColor:'#EF4444' },
  groupTitle:    { fontSize:13, fontWeight:'700', color:'#333' },
  moaCard:       { backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:8, flexDirection:'row', alignItems:'center', elevation:2 },
  moaCardWarn:   { borderWidth:1, borderColor:'#FCA5A5', backgroundColor:'#FFF5F5' },
  moaCode:       { width:52, height:52, borderRadius:12, justifyContent:'center', alignItems:'center', marginRight:12 },
  moaCodeTxt:    { fontSize:16, fontWeight:'800' },
  riskBadge:     { borderRadius:8, paddingHorizontal:8, paddingVertical:3 },
  riskTxt:       { fontSize:11, color:'#fff', fontWeight:'700' },
  efficacyBar:   { flexDirection:'row', gap:3 },
  efficacyDot:   { width:8, height:8, borderRadius:4 },
  phiBox:        { alignItems:'center', backgroundColor:'#FEF3C7', borderRadius:10, paddingHorizontal:10, paddingVertical:6 },
  phiTxt:        { fontSize:10, color:'#D97706', fontWeight:'700' },
  phiDays:       { fontSize:18, fontWeight:'800', color:'#D97706' },
  phiUnit:       { fontSize:10, color:'#D97706' },
});
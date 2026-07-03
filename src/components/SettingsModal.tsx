import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, THEME_PRESETS } from '../context/ThemeContext';
import { useTags } from '../context/TagContext';
import ManageCategoriesModal from './ManageCategoriesModal';

type Props = {
  visible: boolean;
  onClose: () => void;
};

type Section = 'top' | 'tags';

export default function SettingsModal({ visible, onClose }: Props) {
  const { theme, setThemeKey } = useTheme();
  const { tags, addNewTag, removeTag } = useTags();
  const [section, setSection] = useState<Section>('top');
  const [newTagLabel, setNewTagLabel] = useState('');
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const handleAddTag = async () => {
    const label = newTagLabel.trim();
    if (!label) return;
    if (tags.some((t) => t.label === label)) {
      Alert.alert('同じ名前のタグがあります');
      return;
    }
    await addNewTag(label);
    setNewTagLabel('');
  };

  const handleDeleteTag = (key: string, label: string) => {
    Alert.alert(
      'タグを削除する？',
      `「${label}」を削除します。\n過去の記録からもタグが外れます。`,
      [
        { text: 'キャンセル', style: 'cancel' },
        { text: '削除', style: 'destructive', onPress: () => removeTag(key) },
      ]
    );
  };

  const renderTop = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* テーマカラー */}
      <Text style={styles.sectionTitle}>テーマカラー</Text>
      <View style={styles.colorGrid}>
        {THEME_PRESETS.map((preset) => (
          <TouchableOpacity
            key={preset.key}
            style={styles.colorItem}
            onPress={() => setThemeKey(preset.key)}
          >
            <View style={[
              styles.colorCircle,
              { backgroundColor: preset.primary },
              theme.key === preset.key && styles.colorCircleActive,
            ]}>
              {theme.key === preset.key && (
                <Ionicons name="checkmark" size={20} color="#fff" />
              )}
            </View>
            <Text style={[
              styles.colorLabel,
              theme.key === preset.key && { color: theme.primary, fontWeight: '700' },
            ]}>
              {preset.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.divider} />

      {/* カテゴリの管理 */}
      <Text style={styles.sectionTitle}>カテゴリ</Text>
      <TouchableOpacity
        style={[styles.menuRow, { borderColor: theme.primary + '33' }]}
        onPress={() => setCategoryModalOpen(true)}
      >
        <View style={[styles.menuIcon, { backgroundColor: theme.bgLight }]}>
          <Ionicons name="grid-outline" size={20} color={theme.primary} />
        </View>
        <Text style={styles.menuLabel}>カテゴリの管理</Text>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </TouchableOpacity>

      <View style={styles.divider} />

      {/* タグの管理 */}
      <Text style={styles.sectionTitle}>タグ</Text>
      <TouchableOpacity
        style={[styles.menuRow, { borderColor: theme.primary + '33' }]}
        onPress={() => setSection('tags')}
      >
        <View style={[styles.menuIcon, { backgroundColor: theme.bgLight }]}>
          <Ionicons name="pricetag-outline" size={20} color={theme.primary} />
        </View>
        <Text style={styles.menuLabel}>タグの管理</Text>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </TouchableOpacity>
    </ScrollView>
  );

  const renderTags = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>タグの管理</Text>
        <Text style={styles.hint}>記録に自由なタグを付けられます。複数選択可。</Text>

        {/* 既存タグ一覧 */}
        {tags.map((tag) => (
          <View key={tag.key} style={[styles.tagRow, { borderColor: theme.primary + '22' }]}>
            <View style={[styles.tagBadge, { backgroundColor: theme.bgLight }]}>
              <Text style={[styles.tagBadgeText, { color: theme.primary }]}>{tag.label}</Text>
            </View>
            <TouchableOpacity
              style={styles.tagDeleteBtn}
              onPress={() => handleDeleteTag(tag.key, tag.label)}
            >
              <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
            </TouchableOpacity>
          </View>
        ))}

        {/* 新規追加 */}
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>新しいタグを追加</Text>
        <View style={styles.addRow}>
          <TextInput
            style={[styles.tagInput, { borderColor: theme.primary }]}
            value={newTagLabel}
            onChangeText={setNewTagLabel}
            placeholder="例：外食、仕事、旅行"
            placeholderTextColor="#ccc"
            maxLength={10}
            returnKeyType="done"
            onSubmitEditing={handleAddTag}
          />
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
            onPress={handleAddTag}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  return (
    <>
      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.card}>
            {/* ヘッダー */}
            <View style={styles.headerRow}>
              {section !== 'top' ? (
                <TouchableOpacity onPress={() => setSection('top')} style={styles.backBtn}>
                  <Ionicons name="chevron-back" size={24} color={theme.primary} />
                </TouchableOpacity>
              ) : (
                <View style={{ width: 32 }} />
              )}
              <Text style={styles.title}>
                {section === 'top' ? '設定' : 'タグの管理'}
              </Text>
              <TouchableOpacity onPress={() => { setSection('top'); onClose(); }} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color="#999" />
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
              {section === 'top' ? renderTop() : renderTags()}
            </View>
          </View>
        </View>
      </Modal>

      <ManageCategoriesModal
        visible={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20,
  },
  backBtn: { padding: 4 },
  closeBtn: { padding: 4 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333' },

  sectionTitle: { fontSize: 13, color: '#999', fontWeight: '700', marginBottom: 12, letterSpacing: 0.5 },
  hint: { fontSize: 13, color: '#aaa', marginBottom: 12, marginTop: -8 },
  divider: { height: 1, backgroundColor: '#F5F5F5', marginVertical: 20 },

  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 4 },
  colorItem: { alignItems: 'center', width: 64 },
  colorCircle: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  colorCircleActive: {
    borderWidth: 3, borderColor: '#fff',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, elevation: 4,
  },
  colorLabel: { fontSize: 11, color: '#888', textAlign: 'center' },

  menuRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, borderBottomWidth: 1,
  },
  menuIcon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  menuLabel: { flex: 1, fontSize: 16, color: '#333', fontWeight: '600' },

  tagRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1,
  },
  tagBadge: {
    flex: 1, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, alignSelf: 'flex-start',
  },
  tagBadgeText: { fontSize: 14, fontWeight: '600' },
  tagDeleteBtn: { padding: 8 },

  addRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tagInput: {
    flex: 1, borderWidth: 2, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: '#333',
  },
  addBtn: {
    width: 46, height: 46, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
});

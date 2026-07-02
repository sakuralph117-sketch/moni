import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category } from '../types';
import { useCategories } from '../context/CategoryContext';
import CategoryIcon from './CategoryIcon';
import CategoryEditorModal from './CategoryEditorModal';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/**
 * カテゴリ管理画面（一覧＋追加／編集／削除）。
 * 各行タップで編集、右下の「＋」で追加。
 */
export default function ManageCategoriesModal({ visible, onClose }: Props) {
  const { categories, addCategory, updateCategory, removeCategory } = useCategories();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);

  const openAdd = () => { setEditTarget(null); setEditorOpen(true); };
  const openEdit = (cat: Category) => { setEditTarget(cat); setEditorOpen(true); };

  const handleSave = async (data: { label: string; ionicon: string; color: string; bgColor: string }) => {
    if (editTarget) {
      await updateCategory({ ...editTarget, ...data });
    } else {
      await addCategory({ ...data, icon: '🏷️' });
    }
    setEditorOpen(false);
  };

  const handleDelete = async (key: string) => {
    await removeCategory(key);
    setEditorOpen(false);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>カテゴリの管理</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#999" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
            {categories.map((cat) => (
              <TouchableOpacity key={cat.key} style={styles.row} onPress={() => openEdit(cat)}>
                <CategoryIcon category={cat} size={44} />
                <Text style={styles.rowLabel}>{cat.label}</Text>
                {cat.key === 'other' ? (
                  <Text style={styles.fixedTag}>固定</Text>
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#ccc" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Ionicons name="add-circle" size={22} color="#fff" />
            <Text style={styles.addText}>  新しいカテゴリを追加</Text>
          </TouchableOpacity>
        </View>
      </View>

      <CategoryEditorModal
        visible={editorOpen}
        target={editTarget}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  card: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingBottom: 40,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  closeBtn: { padding: 4 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F5F5F5',
  },
  rowLabel: { flex: 1, fontSize: 16, color: '#333', fontWeight: '600', marginLeft: 14 },
  fixedTag: { fontSize: 12, color: '#bbb' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FF6CAB', borderRadius: 16, paddingVertical: 15, marginTop: 16,
  },
  addText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
});

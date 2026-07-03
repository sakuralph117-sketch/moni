import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, Modal,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category } from '../types';
import { COLOR_PALETTE, ICON_CHOICES } from '../constants/categories';

type Props = {
  visible: boolean;
  /** 編集対象。null なら新規追加モード */
  target: Category | null;
  onClose: () => void;
  onSave: (data: { label: string; ionicon: string; color: string; bgColor: string }) => void;
  onDelete?: (key: string) => void;
};

export default function CategoryEditorModal({
  visible, target, onClose, onSave, onDelete,
}: Props) {
  const [label, setLabel] = useState('');
  const [colorIdx, setColorIdx] = useState(0);
  const [icon, setIcon] = useState(ICON_CHOICES[0]);

  useEffect(() => {
    if (visible) {
      if (target) {
        setLabel(target.label);
        const idx = COLOR_PALETTE.findIndex((p) => p.color === target.color);
        setColorIdx(idx >= 0 ? idx : 0);
        setIcon(target.ionicon);
      } else {
        setLabel('');
        setColorIdx(1); // ピンク
        setIcon(ICON_CHOICES[0]);
      }
    }
  }, [visible, target]);

  const isEdit = !!target;
  const canDelete = isEdit && target?.key !== 'other' && !!onDelete;
  const palette = COLOR_PALETTE[colorIdx];

  const handleSave = () => {
    const name = label.trim();
    if (!name) {
      Alert.alert('名前を入力してね', 'カテゴリ名を入力してください');
      return;
    }
    onSave({
      label: name,
      ionicon: icon,
      color: palette.color,
      bgColor: palette.bgColor,
    });
  };

  const handleDelete = () => {
    if (!target || !onDelete) return;
    Alert.alert(
      'カテゴリを削除する？',
      `「${target.label}」を削除します。\nこのカテゴリの過去の記録は「その他」扱いで表示されます。`,
      [
        { text: 'キャンセル', style: 'cancel' },
        { text: '削除', style: 'destructive', onPress: () => onDelete(target.key) },
      ]
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.card}>
          {/* プレビュー */}
          <View style={styles.previewRow}>
            <View style={[styles.previewIcon, { backgroundColor: palette.bgColor }]}>
              <Ionicons name={icon as any} size={26} color={palette.color} />
            </View>
            <Text style={styles.title}>
              {isEdit ? 'カテゴリを編集' : 'カテゴリを追加'}
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* 名前 */}
            <Text style={styles.sectionLabel}>名前</Text>
            <TextInput
              style={styles.input}
              value={label}
              onChangeText={setLabel}
              placeholder="例：カフェ、サブスク、医療費"
              placeholderTextColor="#ccc"
              maxLength={10}
            />

            {/* 色 */}
            <Text style={styles.sectionLabel}>色</Text>
            <View style={styles.colorGrid}>
              {COLOR_PALETTE.map((p, i) => (
                <TouchableOpacity
                  key={p.color}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: p.color },
                    colorIdx === i && styles.colorSwatchActive,
                  ]}
                  onPress={() => setColorIdx(i)}
                >
                  {colorIdx === i && <Ionicons name="checkmark" size={18} color="#fff" />}
                </TouchableOpacity>
              ))}
            </View>

            {/* アイコン */}
            <Text style={styles.sectionLabel}>アイコン</Text>
            <View style={styles.iconGrid}>
              {ICON_CHOICES.map((ic) => (
                <TouchableOpacity
                  key={ic}
                  style={[
                    styles.iconChoice,
                    icon === ic && { borderColor: palette.color, backgroundColor: palette.bgColor },
                  ]}
                  onPress={() => setIcon(ic)}
                >
                  <Ionicons
                    name={ic as any}
                    size={22}
                    color={icon === ic ? palette.color : '#888'}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* ボタン */}
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: palette.color }]}
            onPress={handleSave}
          >
            <Text style={styles.saveText}>{isEdit ? '保存する' : '追加する'}</Text>
          </TouchableOpacity>

          {canDelete && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Text style={styles.deleteText}>このカテゴリを削除</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>キャンセル</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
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
    maxHeight: '88%',
  },
  previewRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  previewIcon: {
    width: 46, height: 46, borderRadius: 23,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333' },

  sectionLabel: { fontSize: 13, color: '#999', marginBottom: 8, marginTop: 8, fontWeight: '600' },
  input: {
    borderWidth: 2,
    borderColor: '#FF6CAB',
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },

  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
  colorSwatch: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  colorSwatchActive: {
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },

  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  iconChoice: {
    width: 46, height: 46, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#F0F0F0', backgroundColor: '#FAFAFA',
  },

  saveBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  deleteBtn: { alignItems: 'center', paddingVertical: 12, marginTop: 4 },
  deleteText: { fontSize: 14, color: '#FF6B6B', fontWeight: '600' },
  cancelBtn: { alignItems: 'center', paddingVertical: 10 },
  cancelText: { fontSize: 15, color: '#999' },
});

import React, { useMemo, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, RefreshControl,
} from 'react-native';
import { useChatRooms } from '../../../hooks/chat/useChatRooms';
import { useSession } from '../../../context/SessionContext';
import { supabase } from '../../../lib/supabase';

const FILTERS = [
  { key: 'all',    label: 'Todos' },
  { key: 'unread', label: 'Sin leer' },
  { key: 'read',   label: 'Leidos'  },
];

function fmt(iso) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString();
}

export default function ChatScreen({ navigation }) {
  const { data: rooms = [], isLoading, refetch, isFetching } = useChatRooms();
  const { session } = useSession();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    return rooms
      .filter(r => filter === 'all'
        ? true
        : filter === 'unread' ? r.unread_count > 0 : r.unread_count === 0)
      .filter(r => r.friend_name?.toLowerCase().includes(search.toLowerCase()));
  }, [rooms, search, filter]);

  const renderItem = useCallback(({ item }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate('ChatRoom', { friendId: item.friend_id, friendName: item.friend_name })}
    >
      <View style={styles.avatar}><Text style={styles.avatarTxt}>{item.friend_name?.[0]}</Text></View>
      <View style={{ flex: 1 }}>
        <View style={styles.rowTop}>
          <Text style={styles.name}>{item.friend_name}</Text>
          <Text style={styles.time}>{fmt(item.last_at)}</Text>
        </View>
        <View style={styles.rowBot}>
          <Text style={styles.preview} numberOfLines={1}>{item.last_message || 'sin mensajes'}</Text>
          {item.unread_count > 0 && (
            <View style={styles.badge}><Text style={styles.badgeTxt}>{item.unread_count}</Text></View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  ), [navigation]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerBrand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkTxt}>CT</Text></View>
          <Text style={styles.title}>CrossTalk</Text>
        </View>
        <TouchableOpacity onPress={() => supabase.auth.signOut()} style={styles.logoutBtn} activeOpacity={0.7}>
          <Text style={styles.logout}>Salir</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.toolbar}>
        <TextInput
          style={styles.search}
          placeholder="Buscar contacto..."
          placeholderTextColor="#d1d5db"
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.filters}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.filterTxt, filter === f.key && styles.filterTxtActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.chatroom_id}
        renderItem={renderItem}
        ListEmptyComponent={() => (
          <Text style={styles.empty}>{isLoading ? '⏳ Cargando chats...' : '📭 No hay chats aún'}</Text>
        )}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor="#FF6711" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0B0B' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
    alignItems: 'center',
    backgroundColor: '#0B0B0B',
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FF6711',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6711',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  brandMarkTxt: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
  title: {
    color: '#F5F5F5',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  logoutBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  logout: {
    color: '#707070',
    fontSize: 13,
    fontWeight: '600',
  },
  toolbar: {
    padding: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A', /* Premium border */
    backgroundColor: '#151515', /* Premium dark secondary */
  },
  search: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#2A2A2A', /* Premium border */
    color: '#F5F5F5', /* Premium light text */
    backgroundColor: '#1A1A1A', /* Premium dark surface */
    fontSize: 15,
    placeholderTextColor: '#A0A0A0', /* Premium dimmed */
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2A2A2A', /* Premium border */
  },
  filterBtnActive: {
    backgroundColor: '#FF6711', /* Premium naranja */
    borderColor: '#FF6711', /* Premium naranja */
  },
  filterTxt: {
    color: '#A0A0A0', /* Premium dimmed */
    fontSize: 12,
    fontWeight: '500',
  },
  filterTxtActive: {
    color: '#FFFFFF', /* Premium white */
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A', /* Premium border */
    gap: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    borderRadius: 8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FF6711', /* Premium naranja */
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: {
    color: '#FFFFFF', /* Premium white */
    fontWeight: '700',
    fontSize: 18,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowBot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  name: {
    color: '#F5F5F5', /* Premium light text */
    fontWeight: '600',
    fontSize: 15,
  },
  time: {
    color: '#A0A0A0', /* Premium dimmed */
    fontSize: 12,
  },
  preview: {
    color: '#D0D0D0', /* Premium secondary text */
    flex: 1,
    marginRight: 8,
    fontSize: 13,
  },
  badge: {
    backgroundColor: '#FF6711', /* Premium naranja */
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTxt: {
    color: '#FFFFFF', /* Premium white */
    fontSize: 11,
    fontWeight: '700',
  },
  empty: {
    color: '#A0A0A0', /* Premium dimmed */
    textAlign: 'center',
    padding: 32,
    fontSize: 16,
  },
});

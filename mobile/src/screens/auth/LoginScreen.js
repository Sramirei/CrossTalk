import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { logger } from '../../utils/logger';

export default function LoginScreen() {
  const [email, setEmail]       = useState('usuario-a@test.com');
  const [password, setPassword] = useState('');
  const [mode, setMode]         = useState('signin');
  const [busy, setBusy]         = useState(false);
  const [err, setErr]           = useState('');

  const submit = async () => {
    setBusy(true); setErr('');
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: email.split('@')[0] } },
        });
        if (error) throw error;
      }
    } catch (e) {
      logger.error('auth', e);
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Brand */}
      <View style={styles.brandMark}>
        <Text style={styles.brandMarkTxt}>CT</Text>
      </View>
      <Text style={styles.title}>CrossTalk</Text>
      <Text style={styles.subtitle}>Mensajería de nueva generación</Text>

      {/* Form card */}
      <View style={styles.form}>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="tu@email.com"
            placeholderTextColor="#505050"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#505050"
            secureTextEntry
            autoComplete="password"
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {!!err && <Text style={styles.err}>{err}</Text>}

        <TouchableOpacity style={styles.btn} onPress={submit} disabled={busy} activeOpacity={0.85}>
          {busy
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnTxt}>{mode === 'signin' ? 'Entrar' : 'Crear cuenta'}</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setErr(''); }}
          activeOpacity={0.7}
        >
          <Text style={styles.link}>
            {mode === 'signin' ? '¿Sin cuenta? Regístrate gratis' : '¿Ya tienes cuenta? Inicia sesión'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B0B0B',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  brandMark: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: '#FF6711',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#FF6711',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  brandMarkTxt: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  title: {
    color: '#F5F5F5',
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.5,
    marginBottom: 6,
  },
  subtitle: {
    color: '#707070',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 36,
  },
  form: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#151515',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 28,
    gap: 14,
  },
  fieldGroup: {
    gap: 7,
  },
  label: {
    color: '#707070',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    color: '#F5F5F5',
    backgroundColor: '#0B0B0B',
    fontSize: 15,
  },
  btn: {
    backgroundColor: '#FF6711',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#FF6711',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  btnTxt: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  link: {
    color: '#707070',
    textAlign: 'center',
    marginTop: 4,
    fontSize: 13,
  },
  err: {
    color: '#FF4444',
    textAlign: 'center',
    fontSize: 13,
    backgroundColor: 'rgba(255,68,68,0.08)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,68,68,0.2)',
  },
});

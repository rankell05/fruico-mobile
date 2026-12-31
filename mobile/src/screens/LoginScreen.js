import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { loginUser, registerUser, clearAuthError } from '../store/authSlice';

export default function LoginScreen({ onSuccess }) {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setLocalError('');
    dispatch(clearAuthError());
  };

  const handleSubmit = async () => {
    setLocalError('');
    dispatch(clearAuthError());

    if (isRegister && !name.trim()) {
      setLocalError('Veuillez entrer votre nom complet.');
      return;
    }
    if (!email.trim() || !password) {
      setLocalError('Veuillez saisir votre email et mot de passe.');
      return;
    }
    if (isRegister && password.length < 6) {
      setLocalError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    const action = isRegister
      ? registerUser({ name: name.trim(), email: email.trim(), password })
      : loginUser({ email: email.trim(), password });

    const result = await dispatch(action);
    if (result.meta.requestStatus === 'fulfilled' && onSuccess) {
      onSuccess(result.payload.user);
    }
  };

  const fillTestAccount = (testEmail, testPassword) => {
    setIsRegister(false);
    setEmail(testEmail);
    setPassword(testPassword);
    setLocalError('');
    dispatch(clearAuthError());
  };

  const displayError = localError || error;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.shieldCircle}>
            <Ionicons name="shield-checkmark" size={32} color={COLORS.royal} />
          </View>
          <Text style={styles.heroTitle}>
            {isRegister ? 'Créer un compte FRUICO' : 'Connexion FRUICO'}
          </Text>
          <Text style={styles.heroSubtitle}>
            {isRegister
              ? 'Créez votre compte pour commander et suivre vos livraisons.'
              : 'Connectez-vous pour retrouver votre panier et vos commandes.'}
          </Text>
        </View>

        <View style={styles.card}>
          {/* Mode Toggle */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, !isRegister && styles.tabBtnActive]}
              onPress={() => switchMode(false)}
            >
              <Text style={[styles.tabText, !isRegister && styles.tabTextActive]}>
                Se connecter
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, isRegister && styles.tabBtnActive]}
              onPress={() => switchMode(true)}
            >
              <Text style={[styles.tabText, isRegister && styles.tabTextActive]}>
                S'inscrire
              </Text>
            </TouchableOpacity>
          </View>

          {displayError ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.red} />
              <Text style={styles.errorText}>{displayError}</Text>
            </View>
          ) : null}

          {isRegister && (
            <>
              <Text style={styles.label}>Nom complet</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={18} color={COLORS.textMuted} />
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Sara Benali"
                  placeholderTextColor={COLORS.textLight}
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </>
          )}

          <Text style={styles.label}>Adresse email</Text>
          <View style={styles.inputRow}>
            <Ionicons name="mail-outline" size={18} color={COLORS.textMuted} />
            <TextInput
              style={styles.input}
              placeholder="exemple@fruico.dz"
              placeholderTextColor={COLORS.textLight}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <Text style={styles.label}>Mot de passe</Text>
          <View style={styles.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textLight}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Ionicons
                  name={isRegister ? 'person-add' : 'log-in'}
                  size={18}
                  color={COLORS.white}
                />
                <Text style={styles.submitText}>
                  {isRegister ? 'Créer mon compte' : 'Se connecter'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.demoSection}>
            <Text style={styles.demoTitle}>Comptes de test :</Text>
            <View style={styles.demoRow}>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => fillTestAccount('client@fruico.dz', 'Password123!')}
              >
                <Text style={styles.demoBtnText}>Client</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={() => fillTestAccount('admin@fruico.dz', 'admin')}
              >
                <Text style={styles.demoBtnText}>Admin</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.iceUltra,
  },
  container: {
    padding: SPACING.lg,
    paddingBottom: 32,
  },
  heroCard: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
    marginTop: SPACING.sm,
  },
  shieldCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.iceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: COLORS.textDark,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
    paddingHorizontal: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.iceUltra,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginBottom: SPACING.md,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.xs,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.card,
  },
  tabText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.royal,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.redLight,
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.md,
  },
  errorText: {
    flex: 1,
    color: '#991b1b',
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textBody,
    marginBottom: 6,
    marginTop: SPACING.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.iceUltra,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    height: 46,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textDark,
  },
  submitBtn: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.royal,
    height: 48,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  demoSection: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 8,
    textAlign: 'center',
  },
  demoRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  demoBtn: {
    flex: 1,
    backgroundColor: COLORS.iceLight,
    paddingVertical: 9,
    borderRadius: RADIUS.xs,
    alignItems: 'center',
  },
  demoBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.royal,
  },
});

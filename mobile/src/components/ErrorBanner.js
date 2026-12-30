import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../theme/theme';

export default function ErrorBanner({ message, onRetry, compact = false }) {
  if (!message) return null;

  return (
    <View style={[styles.container, compact && styles.compact]}>
      <View style={styles.row}>
        <Ionicons name="alert-circle" size={22} color={COLORS.red} />
        <View style={styles.textBox}>
          <Text style={styles.title}>Erreur de connexion API</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
      {onRetry && (
        <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
          <Ionicons name="refresh" size={16} color={COLORS.white} />
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.redLight,
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    margin: SPACING.lg,
  },
  compact: {
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.sm,
    padding: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  textBox: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991b1b',
    marginBottom: 2,
  },
  message: {
    fontSize: 13,
    color: '#7f1d1d',
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.royal,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  retryText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
});

import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  I18nManager,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { colors, spacing, typography, borderRadius } from '../../src/theme';
import { authAPI } from '../../src/api/client';
import { useAuthStore } from '../../src/store';

type Step = 'phone' | 'otp';

export default function AuthScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setToken, setUser } = useAuthStore();

  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const otpRefs = useRef<(TextInput | null)[]>([]);
  const isRTL = I18nManager.isRTL;

  // Format phone number for display
  const formatPhone = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 5) return `${cleaned.slice(0, 2)} ${cleaned.slice(2)}`;
    if (cleaned.length <= 8) return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`;
    return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8, 10)}`;
  };

  // Handle phone submission
  const handlePhoneSubmit = async () => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 9) {
      Alert.alert(t('common.error'), t('auth.invalidPhone'));
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const fullPhone = cleaned.startsWith('0') ? cleaned : `0${cleaned}`;
      await authAPI.requestOTP(fullPhone);
      setStep('otp');
      startCountdown();
    } catch (error: any) {
      Alert.alert(t('common.error'), error.messageAr || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Start resend countdown
  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Handle OTP input
  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-submit when complete
    if (newOtp.every((digit) => digit) && newOtp.join('').length === 6) {
      handleOtpSubmit(newOtp.join(''));
    }
  };

  // Handle OTP keypress for backspace
  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // Handle OTP submission
  const handleOtpSubmit = async (code: string) => {
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const cleaned = phone.replace(/\D/g, '');
      const fullPhone = cleaned.startsWith('0') ? cleaned : `0${cleaned}`;

      const response: any = await authAPI.verifyOTP(fullPhone, code, {
        deviceType: Platform.OS,
      });

      if (response.success) {
        setToken(response.data.token);
        setUser(response.data.user);

        if (response.data.user.needsRegistration) {
          router.replace('/(auth)/register');
        } else {
          router.replace('/(app)');
        }
      }
    } catch (error: any) {
      Alert.alert(t('common.error'), error.messageAr || error.message);
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP
  const handleResend = async () => {
    if (countdown > 0) return;
    handlePhoneSubmit();
  };

  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryDark]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        {/* Logo & Title */}
        <View style={styles.header}>
          <Text style={styles.logo}>خطاف</Text>
          <Text style={styles.tagline}>{t('app.tagline')}</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.title}>
            {step === 'phone' ? t('auth.welcome') : t('auth.verifyCode')}
          </Text>

          {step === 'phone' ? (
            <>
              <Text style={styles.label}>{t('auth.phoneHint')}</Text>
              <View style={styles.phoneContainer}>
                <Text style={styles.countryCode}>+212</Text>
                <TextInput
                  style={[styles.phoneInput, isRTL && styles.rtlInput]}
                  value={formatPhone(phone)}
                  onChangeText={(text) => setPhone(text.replace(/\D/g, ''))}
                  placeholder={t('auth.phonePlaceholder')}
                  placeholderTextColor={colors.gray[400]}
                  keyboardType="phone-pad"
                  maxLength={14}
                  autoFocus
                />
              </View>

              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handlePhoneSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.buttonText}>{t('auth.sendCode')}</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.label}>
                {t('auth.codeHint', { phone: `+212 ${formatPhone(phone)}` })}
              </Text>

              <View style={[styles.otpContainer, isRTL && styles.rtlRow]}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => (otpRefs.current[index] = ref)}
                    style={[styles.otpInput, digit && styles.otpInputFilled]}
                    value={digit}
                    onChangeText={(text) => handleOtpChange(text.slice(-1), index)}
                    onKeyPress={({ nativeEvent }) =>
                      handleOtpKeyPress(nativeEvent.key, index)
                    }
                    keyboardType="number-pad"
                    maxLength={1}
                    autoFocus={index === 0}
                  />
                ))}
              </View>

              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={() => handleOtpSubmit(otp.join(''))}
                disabled={isLoading || otp.some((d) => !d)}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.buttonText}>{t('auth.verify')}</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resendButton}
                onPress={handleResend}
                disabled={countdown > 0}
              >
                <Text
                  style={[
                    styles.resendText,
                    countdown > 0 && styles.resendTextDisabled,
                  ]}
                >
                  {countdown > 0
                    ? t('auth.resendIn', { seconds: countdown })
                    : t('auth.resendCode')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.backButton}
                onPress={() => {
                  setStep('phone');
                  setOtp(['', '', '', '', '', '']);
                }}
              >
                <Text style={styles.backText}>{t('common.back')}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    fontSize: 64,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: spacing.sm,
  },
  tagline: {
    fontSize: typography.sizes.lg,
    color: colors.white,
    opacity: 0.9,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  countryCode: {
    fontSize: typography.sizes.lg,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.gray[100],
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  phoneInput: {
    flex: 1,
    fontSize: typography.sizes.lg,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rtlInput: {
    textAlign: 'right',
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.white,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  otpInput: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    fontSize: typography.sizes.xxl,
    fontWeight: 'bold',
    textAlign: 'center',
    color: colors.text,
  },
  otpInputFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.gray[50],
  },
  resendButton: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  resendText: {
    fontSize: typography.sizes.md,
    color: colors.primary,
  },
  resendTextDisabled: {
    color: colors.textLight,
  },
  backButton: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  backText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
});

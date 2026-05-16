import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useUser } from '../../context/UserContext';
import { Colors } from '../../constants/colors';

export default function WalletScreen() {
  const router = useRouter();
  const { walletBalance, transactions, isLoading, fetchWallet, initiateRazorpayPayment, verifyRazorpayPayment } = useUser();

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleAddMoney = async () => {
    Alert.prompt(
      'Add Money',
      'Enter amount to add to wallet (₹)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Proceed',
          onPress: async (amount?: string) => {
            const numAmount = Number(amount);
            if (isNaN(numAmount) || numAmount <= 0) {
              Alert.alert('Invalid Amount', 'Please enter a valid amount');
              return;
            }

            const res = await initiateRazorpayPayment(numAmount, 'WALLET_RECHARGE');
            if (res && res.razorpayOrderId) {
              // Simulating Razorpay SDK success for verification
              const success = await verifyRazorpayPayment({
                razorpayOrderId: res.razorpayOrderId,
                razorpayPaymentId: 'pay_test_' + Date.now(),
                razorpaySignature: 'simulated_signature'
              });
              if (success) {
                Alert.alert('Success', 'Money added to wallet successfully');
              }
            }
          }
        }
      ],
      'plain-text',
      '500'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wallet</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <View style={styles.balanceRow}>
            {isLoading && walletBalance === 0 ? (
              <ActivityIndicator color={Colors.white} size="large" />
            ) : (
              <Text style={styles.balanceAmount}>₹{walletBalance.toLocaleString('en-IN')}</Text>
            )}
          </View>
          <TouchableOpacity style={styles.addMoneyButton} onPress={handleAddMoney}>
            <Text style={styles.addMoneyText}>+ Add Money</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {transactions.length === 0 && !isLoading && (
            <Text style={styles.emptyText}>No transactions yet</Text>
          )}
          {transactions.map((tx) => {
            const isCredit = tx.type === 'CREDIT' || tx.transactionType === 'CREDIT' || tx.amount > 0;
            return (
              <View key={tx.id || Math.random().toString()} style={styles.txRow}>
                <View style={[styles.txIconBg, { backgroundColor: isCredit ? '#E8F5E9' : '#FFEBEE' }]}>
                  <Text style={styles.txIcon}>{isCredit ? '↓' : '↑'}</Text>
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>{tx.title || tx.remark || (isCredit ? 'Wallet Top-up' : 'Ride Payment')}</Text>
                  <Text style={styles.txDate}>{tx.date || new Date(tx.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.txAmount, { color: isCredit ? '#2E7D32' : '#C62828' }]}>
                  {isCredit ? '+' : '-'}₹{Math.abs(tx.amount)}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: Colors.black,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.black,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  balanceCard: {
    backgroundColor: Colors.primary,
    borderRadius: 24,
    padding: 24,
    marginTop: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '600',
  },
  balanceRow: {
    marginVertical: 12,
    height: 48,
    justifyContent: 'center',
  },
  balanceAmount: {
    color: Colors.white,
    fontSize: 36,
    fontWeight: '900',
  },
  addMoneyButton: {
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  addMoneyText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    paddingHorizontal: 10,
  },
  actionItem: {
    alignItems: 'center',
  },
  actionIconBg: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.grey[800],
  },
  transactionsSection: {
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 20,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  txIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  txIcon: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.black,
  },
  txDate: {
    fontSize: 12,
    color: Colors.grey[500],
    marginTop: 2,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '800',
  },
  emptyText: {
    color: Colors.grey[500],
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },
});

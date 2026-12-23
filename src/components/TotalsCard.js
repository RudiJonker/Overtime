import { Text, View } from 'react-native';
import { colors, fonts, spacing } from '../theme';
import { Card, Label, Row, Stat } from '../ui';
import { formatDate, formatDuration } from '../lib/time';

export default function TotalsCard({ totals, title, children, showBalance = true }) {
  return (
    <Card>
      {title ? <Label>{title}</Label> : null}
      {children}
      <Row>
        <Stat label="Weekdays" value={formatDuration(totals.weekday)} color={colors.weekday} />
        <Stat label="Weekends & PH" value={formatDuration(totals.weekend)} color={colors.weekend} sub={`${totals.weekendDays} day${totals.weekendDays === 1 ? '' : 's'}`} />
      </Row>
      <Stat label="Total overtime" value={formatDuration(totals.total)} color="#fff" tint={colors.primary} light style={{ borderColor: colors.primary }} sub={`${totals.daysWorked} days logged · ${formatDuration(totals.worked)} worked`} />
      {totals.broughtForward ? (
        <Text style={{ fontFamily: fonts.semi, fontSize: 12, color: colors.muted }}>
          Includes {formatDuration(totals.broughtForward.weekday + totals.broughtForward.weekend)} brought forward (up to {formatDate(totals.broughtForward.upTo)})
        </Text>
      ) : null}
      {showBalance && totals.lieu > 0 ? (
        <View style={{ gap: spacing.md }}>
          <Row>
            <Stat label="Lieu taken" value={formatDuration(-totals.lieu)} color={colors.leave} tint={colors.leaveLight} />
            <Stat label="Balance" value={formatDuration(totals.balance)} color={colors.positive} tint={colors.positiveLight} />
          </Row>
        </View>
      ) : null}
    </Card>
  );
}

import { useOutletContext } from 'react-router-dom';
import Overview from '../components/dashboard/Overview';

export default function DashboardOverview() {
  const { user, email, mobile, dashboard } = useOutletContext();
  return <Overview user={user} email={email} mobile={mobile} dashboard={dashboard} />;
}

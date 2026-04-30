import { useOutletContext } from 'react-router-dom';
import Submissions from '../components/dashboard/Submissions';

export default function DashboardSubmissions() {
  const { filledTemplates, ftLoading } = useOutletContext();
  return <Submissions list={filledTemplates} loading={ftLoading} />;
}

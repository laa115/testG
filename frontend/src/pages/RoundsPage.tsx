import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Typography,
  Paper,
  Link,
  CircularProgress,
} from '@mui/material';
import { roundsApi } from '../api';
import { useAuthStore } from '../store/auth';

const RoundsPage = () => {
  const user = useAuthStore(state => state.user);
  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ['rounds'],
    queryFn: () => roundsApi.list()
  });

  const rounds = response?.data;

  const navigate = useNavigate();

  const handleCreateRound = async () => {
    try {
      const response = await roundsApi.create();
      console.log('Created round:', response.data);
      const newRound = response.data;
      navigate(`/rounds/${newRound.id}`);
    } catch (error) {
      console.error('Error creating round:', error);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4">Список РАУНДОВ</Typography>
        <Typography>{user?.username}</Typography>
      </Box>

      {user?.role === 'ADMIN' && (
        <Button
          variant="contained"
          onClick={handleCreateRound}
          sx={{ mb: 3 }}
        >
          Создать раунд
        </Button>
      )}

      {rounds?.map((round) => (
        <Paper
          key={round.id}
          sx={{ p: 3, mb: 2 }}
        >
          <Link
            component={RouterLink}
            to={`/rounds/${round.id}`}
            color="inherit"
            underline="none"
          >
            <Typography variant="subtitle1" gutterBottom>
              ● Round ID: {round.id}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Start: {new Date(round.startTime).toLocaleString()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              End: {new Date(round.endTime).toLocaleString()}
            </Typography>

            <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Typography variant="body1">
                Статус: {round.status === 'COOLDOWN' ? 'Cooldown' : round.status === 'ACTIVE' ? 'Активен' : 'Завершен'}
              </Typography>
            </Box>
          </Link>
        </Paper>
      ))}
    </Box>
  );
};

export default RoundsPage;

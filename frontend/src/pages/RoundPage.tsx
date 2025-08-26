import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
} from '@mui/material';
import { roundsApi } from '../api';
import { useAuthStore } from '../store/auth';
import GooseImage from '../components/GooseImage';

const RoundPage = () => {
  const { id = '' } = useParams();
  const user = useAuthStore(state => state.user);
  const [timeLeft, setTimeLeft] = useState('');

  const {
    data: response,
    isLoading,
    refetch
  } = useQuery({
    queryKey: ['round', id],
    queryFn: () => roundsApi.get(id),
    refetchInterval: 1000
  });

  const round = response?.data;

  useEffect(() => {
    if (!round) return;

    const updateTimeLeft = () => {
      const now = new Date().getTime();
      const start = new Date(round.startTime).getTime();
      const end = new Date(round.endTime).getTime();

      if (now < start) {
        // Период Cooldown
        const diff = Math.max(0, Math.floor((start - now) / 1000));
        const minutes = Math.floor(diff / 60).toString().padStart(2, '0');
        const seconds = (diff % 60).toString().padStart(2, '0');
        setTimeLeft(`Подготовка! Раунд начнется через ${minutes}:${seconds}`);
      } else if (now < end) {
        // Активный раунд
        const diff = Math.max(0, Math.floor((end - now) / 1000));
        const minutes = Math.floor(diff / 60).toString().padStart(2, '0');
        const seconds = (diff % 60).toString().padStart(2, '0');
        setTimeLeft(`Тапай! До конца раунда: ${minutes}:${seconds}`);
      } else {
        setTimeLeft('Раунд завершен');
      }
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [round]);

  const handleTap = async () => {
    try {
      await roundsApi.tap(id);

      refetch();
    } catch (error) {
      console.error('Error tapping:', error);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!round) {
    return <Typography>Раунд не найден</Typography>;
  }

  // Определяем текущий статус на основе времени
  const now = new Date();
  const startTime = new Date(round.startTime);
  const endTime = new Date(round.endTime);

  let currentStatus = round.status;
  if (now >= endTime) {
    currentStatus = 'FINISHED';
  } else if (now >= startTime) {
    currentStatus = 'ACTIVE';
  } else {
    currentStatus = 'COOLDOWN';
  }

  const isActive = currentStatus === 'ACTIVE';
  const isCooldown = currentStatus === 'COOLDOWN';
  const isFinished = currentStatus === 'FINISHED';

  return (
    <Paper sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography variant="h5" color={isActive ? 'success.main' : isCooldown ? 'info.main' : 'text.primary'}>
          {isActive ? '🎮 Раунд активен!' : isCooldown ? '⏳ Подготовка...' : '🏁 Раунд завершен'}
        </Typography>
        <Typography>{user?.username}</Typography>
      </Box>

      <Box
        component="button"
        onClick={isActive ? handleTap : undefined}
        sx={{
          width: '100%',
          border: 'none',
          background: 'none',
          cursor: isActive ? 'pointer' : 'default',
          '&:hover': {
            opacity: isActive ? 0.8 : 1,
          },
        }}
      >
        <GooseImage />
      </Box>

      <Box sx={{ textAlign: 'center', mt: 4 }}>
        <Typography 
          variant="h5" 
          gutterBottom 
          color={isActive ? 'success.main' : isCooldown ? 'info.main' : 'text.primary'}
          sx={{ fontWeight: 'bold' }}
        >
          {timeLeft}
        </Typography>

        {round.userScore && (
          <Typography variant="h6" gutterBottom>
            Мои очки - {round.userScore.points}
          </Typography>
        )}

        {isFinished && (
          <Box sx={{ mt: 4, pt: 4, borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="h6" gutterBottom>
              Всего: {round.totalScore}
            </Typography>
            {round.winner && (
              <Typography variant="h6" gutterBottom>
                Победитель - {round.winner.user.username}: {round.winner.points}
              </Typography>
            )}
            <Typography variant="h6">
              Мои очки: {round.userScore?.points || 0}
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default RoundPage;

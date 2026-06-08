import { app } from './app';
import { environment } from './config/environment';

const start = () => {
  app.listen(environment.port, () => {
    console.log(`Server listening on port ${environment.port} in ${environment.nodeEnv} mode`);
  });
};

start();

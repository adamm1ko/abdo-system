module.exports = (client, chalk) => {
  client.on('ready', async () => {
    await client.application.commands.set([
      {
        name: 'تحذير البائع',
        type: 'MESSAGE'
      },
    ]);
  });
};

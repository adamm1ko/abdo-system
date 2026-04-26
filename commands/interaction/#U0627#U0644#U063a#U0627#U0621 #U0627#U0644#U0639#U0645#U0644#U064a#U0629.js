const { client } = require('../../index');
const { getBuyShopComponents } = require('./Buy'); 

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'ReturnToMainMenu') {
    const payload = getBuyShopComponents(interaction); 
    await interaction.update(payload); 
  }
});


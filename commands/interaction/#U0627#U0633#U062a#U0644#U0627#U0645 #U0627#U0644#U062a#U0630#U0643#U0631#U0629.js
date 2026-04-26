const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');
const { client, db, dbpoint, dbTickets, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');

async function handleClaim(interaction) {
  if (!interaction.member.roles.cache.has(settings.Admins.DiscordStaff)) {
    return interaction.reply({ content: `You don't have permission to use this button.`, ephemeral: true });
  }

  const DataTicket = await dbTickets.get('Tickets_Support');
  const ticket = DataTicket?.find(t => t.Ticket === interaction.channel.id);

  if (ticket && ticket.claim !== null) {
    return interaction.reply({ 
      content: `**تم استلام هذه التذكرة بالفعل من قبل الاداري <@${ticket.claim}>**`, 
      ephemeral: true 
    });
  }

  const claimRow = interaction.message.components[0];
  if (claimRow && claimRow.components[1]) {
    claimRow.components[1]
      .setLabel(`${interaction.user.displayName} مستلمة من قبل`)
      .setDisabled(true);
  }

  const cancelExists = interaction.message.components.some(row =>
    row.components.some(button => button.customId === 'CancelClaimTicket')
  );
  if (!cancelExists) {
    const cancelButton = new MessageButton()
      .setCustomId('CancelClaimTicket')
      .setLabel('إلغاء الاستلام')
      .setStyle('DANGER');
    const cancelRow = new MessageActionRow().addComponents(cancelButton);
    const updatedComponents = [...interaction.message.components, cancelRow];
    await interaction.message.edit({ components: updatedComponents });
  }

  const embed = new MessageEmbed()
    .setColor(settings.لون_الامبيد)
    .setTitle('تم استلام التذكرة بنجاح')
    .setDescription(`**تم استلام تذكرة ${interaction.channel} من قبل الاداري ${interaction.user}**`)
    .setAuthor({ name: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) })
    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) });

  ticket.claim = interaction.user.id;
  await dbTickets.set('Tickets_Support', DataTicket);

  const Datapoints = await dbpoint.get('Points_Staff');
  const userPoint = Datapoints?.find(t => t.userid == interaction.user.id);
  if (userPoint) {
    userPoint.point += 1;
    await dbpoint.set('Points_Staff', Datapoints);
  } else {
    await dbpoint.push('Points_Staff', { userid: interaction.user.id, point: 1 });
  }

  await interaction.channel.setName(`claimed-${interaction.user.username}`);

  if (!interaction.replied && !interaction.deferred) {
    await interaction.reply({ embeds: [embed] });
  } else {
    await interaction.editReply({ embeds: [embed] });
  }
}

async function handleUnclaim(interaction) {
  if (!interaction.member.roles.cache.has(settings.Admins.DiscordStaff)) {
    return interaction.reply({ content: `You don't have permission to use this button.`, ephemeral: true });
  }

  const DataTicket = await dbTickets.get('Tickets_Support');
  const ticket = DataTicket?.find(t => t.Ticket === interaction.channel.id);

  if (!ticket || ticket.claim === null) {
    return interaction.reply({ content: `هذه التذكرة لم يتم استلامها بعد.`, ephemeral: true });
  }

  const claimRow = interaction.message.components[0];
  if (claimRow && claimRow.components[1]) {
    claimRow.components[1]
      .setLabel('استلام التذكرة')
      .setDisabled(false);
  }

  const updatedComponents = interaction.message.components.map(row => {
    const filtered = row.components.filter(button => button.customId !== 'CancelClaimTicket');
    return new MessageActionRow().addComponents(filtered);
  }).filter(row => row.components.length > 0);

  await interaction.message.edit({ components: updatedComponents });

  const previousClaimer = ticket.claim;
  ticket.claim = null;
  await dbTickets.set('Tickets_Support', DataTicket);

  const Datapoints = await dbpoint.get('Points_Staff');
  const userPoint = Datapoints?.find(t => t.userid == interaction.user.id);
  if (userPoint) {
    userPoint.point -= 1;
    await dbpoint.set('Points_Staff', Datapoints);
  }

  let previousClaimerMember;
  try {
    previousClaimerMember = await interaction.guild.members.fetch(previousClaimer);
  } catch (e) {
    previousClaimerMember = { user: { username: "unknown" } };
  }
  const newChannelName = `un-claimed-${previousClaimerMember.user.username}`;
  await interaction.channel.setName(newChannelName);

  const cancelMsg = `تم إلغاء استلام تذكرة ${interaction.channel.name} من قبل الاداري <@${interaction.user.id}> <@&${settings.Admins.DiscordStaff}>`;
  await interaction.reply({ content: cancelMsg, ephemeral: false });
}

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;

  switch (interaction.customId) {
    case 'ClaimTicket':
      await handleClaim(interaction);
      break;
    case 'CancelClaimTicket':
      await handleUnclaim(interaction);
      break;
  }
});
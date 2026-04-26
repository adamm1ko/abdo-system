const { 
  MessageEmbed, MessageActionRow, MessageButton 
} = require('discord.js');
const { client, db, dbTickets, dbCloseTicket, settings } = require('../../index');
const discordTranscripts = require('discord-html-transcripts');
const { default: chalk } = require('chalk');

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;
  if (interaction.customId === 'CloseTicket') {
    
    const supportTickets = (await dbTickets.get('Tickets_Support')) || [];
    const ticketData = supportTickets.find(t => t.Ticket == interaction.channel.id);
    const ticketOwnerId = ticketData ? ticketData.userid : "unknown";
    
    const confirmMessage = `<@${ticketOwnerId}> || صاحب التذكرة\n ${interaction.user} - هل انت متاكد من اغلاق التذكرة ؟`;
    
    const confirmRow = new MessageActionRow().addComponents(
      new MessageButton()
        .setCustomId('confirmCloseTicket')
        .setLabel('إغلاق التذكرة')
        .setStyle('DANGER'),
      new MessageButton()
        .setCustomId('cancelCloseTicket')
        .setLabel('إلغاء')
        .setStyle('SECONDARY')
    );
    
    await interaction.reply({ content: confirmMessage, embeds: [], components: [confirmRow] });
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;
  if (interaction.customId === 'cancelCloseTicket') {
    const supportTickets = (await dbTickets.get('Tickets_Support')) || [];
    const ticketData = supportTickets.find(t => t.Ticket == interaction.channel.id);
    const ticketOwnerId = ticketData ? ticketData.userid : "unknown";

    
    setTimeout(() => {
      interaction.message.delete().catch(() => {});
    }, 1);
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;
  if (interaction.customId === 'confirmCloseTicket') {

    const supportTickets = (await dbTickets.get('Tickets_Support')) || [];
    const ticketData = supportTickets.find(t => t.Ticket == interaction.channel.id);
    const ticketOwnerId = ticketData ? ticketData.userid : "unknown";
    
    const deleteMessage = ` ${interaction.user}  **جاري حذف التذكرة | ✅**`;
    await interaction.update({ content: deleteMessage, embeds: [], components: [] });
    
    const transcript = await discordTranscripts.createTranscript(interaction.channel, {
      limit: -1,
      returnType: 'attachment',
      fileName: `${interaction.channel.name}.html`,
      minify: true,
      saveImages: true,
      useCDN: false,
    });
    
    const transcriptChannel = await client.channels.fetch(settings.Rooms.LogTranscreipt);
    await interaction.editReply({ content: `**جاري انشاء الترانسكريبت |📜**` });

    const msg = await transcriptChannel.send({ files: [transcript] });
    await transcriptChannel.send({ 
      content: `Room ID: ${interaction.channel.id}\nRoom Name: ${interaction.channel.name}\nTime: <t:${Math.floor(Date.now()/1000)}:R>\n[View Transcript](https://mahto.id/chat-exporter?url=${msg.attachments.first().url})\nClosed by: ${interaction.user} \nTicket Member:<@${ticketOwnerId}> `
    });
    
    try {
      const DataTicket = (await dbTickets.get('Tickets_Support')) || [];
      const E = DataTicket.find((t) => t.Ticket == interaction.channel.id);
      if (E) {
        E.type = 'close';
        E.transcrept = `https://mahto.id/chat-exporter?url=${msg.attachments.first().url}`;
        await dbCloseTicket.push('Tickets_Support', E);
        await dbTickets.set('Tickets_Support', DataTicket.filter(t => t.Ticket !== interaction.channel.id));
      }
      
      
      await interaction.editReply({ content: `**تم حفظ الترانسكريبت وحذف التذكرة |✨**` });
      setTimeout(() => {
        interaction.channel.delete();
      }, 2000);
    } catch (err) {
      console.log(chalk.red(err));
    }
  }





});




const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');
const { client, db, dbTickets, dbCloseTicket, settings } = require('../../index');
const discordTranscripts = require('discord-html-transcripts');
const { default: chalk } = require('chalk');

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  
  if (message.content.toLowerCase().startsWith('$delete')) {
    if (message.channel.parentId !== settings.CetagryTicket.support) {
      return message.reply("هذه القناه ليست تكت!!");
    }
    
    try {
      const transcript = await discordTranscripts.createTranscript(message.channel, {
        limit: -1,
        returnType: 'attachment',
        fileName: `${message.channel.name}.html`,
        minify: true,
        saveImages: true,
        useCDN: false,
      });
      
      let transcriptChannel;
      try {
        transcriptChannel = await client.channels.fetch(settings.Rooms.LogTranscreipt);
        if (!transcriptChannel) throw new Error("Transcript channel not found");
      } catch (error) {
        console.error("Transcript channel not found:", error);
        return message.reply("لا يمكن العثور على قناة الترانسكريبت. تأكد من صحة المعرف في الإعدادات.").catch(() => {});
      }
      
      const transcriptMsg = await transcriptChannel.send({ files: [transcript] });
      await transcriptChannel.send({ 
               content: `Room ID: ${message.channel.id}\nRoom Name: ${message.channel.name}\nTime: <t:${Math.floor(Date.now() / 1000)}:R>\n[View Transcript](https://mahto.id/chat-exporter?url=${transcriptMsg.attachments.first().url})`
      });
      
      const ticketData = (await dbTickets.get('Tickets_Support')) || [];
      const ticketRecord = ticketData.find(t => t.Ticket === message.channel.id);
      
      if (ticketRecord) {
        const updatedData = ticketData.filter(t => t.Ticket !== message.channel.id);
        await dbTickets.set('Tickets_Support', updatedData);
      }
      
      await message.reply("تم إنشاء الترانسكريبت وحذف التذكرة.");
      
      if (message.channel.deletable) {
        setTimeout(async () => {
          try {
            await message.channel.delete("تم حذف التذكرة بعد إنشاء الترانسكريبت");
            console.log(chalk.green(`✅ تم حذف القناة ${message.channel.name} بنجاح!`));
          } catch (err) {
            console.error(chalk.red("❌ Error deleting channel:"), err);
            await message.reply("حدث خطأ أثناء حذف القناة. تأكد من صلاحيات البوت");
          }
        }, 5000); 
      } else {
        await message.reply("لا أملك صلاحية حذف هذه القناة.");
      }
    } catch (error) {
      console.error(chalk.red("❌ Error in $delete command:"), error);
      await message.reply("حدث خطأ أثناء إنشاء الترانسكريبت أو حذف التذكرة.");
    }
  }
});
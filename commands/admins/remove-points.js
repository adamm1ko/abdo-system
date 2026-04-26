const { Client, MessageEmbed, MessageActionRow, MessageSelectMenu } = require('discord.js');
const { client, settings } = require('../../index');
const fs = require('fs');
const path = require('path');

client.on('messageCreate', async message => {
  if (message.author.bot) return;

  if (!message.content.startsWith(`${settings.prefix}remove`)) return;

  if (!message.member.roles.cache.has(settings.RoleCoOwner)) {
    return message.reply("❌ ليس لديك الصلاحيات لاستخدام هذا الأمر.");
  }

  const args = message.content.split(" ");
  const mentionedUser = message.mentions.users.first();
  const pointsToRemove = parseInt(args[2]);

  if (!mentionedUser || isNaN(pointsToRemove) || pointsToRemove <= 0) {
    return message.reply("❌ يجب منشن الشخص ثم كتابة عدد النقاط المراد إزالتها.");
  }

  const row = new MessageActionRow().addComponents(
    new MessageSelectMenu()
      .setCustomId('selectType')
      .setPlaceholder('اختر نوع النقاط التي تريد إزالتها')
      .addOptions([
        {
          label: 'تحذير',
          description: 'إزالة نقاط تحذير',
          value: 'warn'
        },
        {
          label: 'تكت',
          description: 'إزالة نقاط تكت',
          value: 'point'
        }
      ])
  );

  const embed = new MessageEmbed()
    .setTitle('اختيار نوع النقاط')
    .setDescription(`اختر نوع النقاط التي تريد إزالتها من ${mentionedUser} بمقدار ${pointsToRemove} نقطة`);

  const selectMessage = await message.reply({ embeds: [embed], components: [row] });

  const filter = i => i.customId === 'selectType' && i.user.id === message.author.id;
  const collector = selectMessage.createMessageComponentCollector({ filter, time: 15000, max: 1 });

  collector.on('collect', async interaction => {
    await interaction.deferUpdate();
    const selectedValue = interaction.values[0];

    const filePath = path.join(__dirname, '../../database/Points.json');
    let fileData;
    try {
      fileData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      fileData = { Points_Staff: [] };
    }

    if (!fileData.Points_Staff) {
      fileData.Points_Staff = [];
    }

    let userRecord = fileData.Points_Staff.find(record => record.userid === mentionedUser.id);
    if (!userRecord) {
      userRecord = {
        userid: mentionedUser.id,
        point: 0,
        Warn: 0
      };
      fileData.Points_Staff.push(userRecord);
    }

    if (selectedValue === 'warn') {
      userRecord.Warn = Math.max(0, userRecord.Warn - pointsToRemove);
    } else if (selectedValue === 'point') {
      userRecord.point = Math.max(0, userRecord.point - pointsToRemove);
    }

    fs.writeFileSync(filePath, JSON.stringify(fileData, null, 2), 'utf8');

    const responseEmbed = new MessageEmbed()
      .setTitle('✅ تم التحديث')
      .setDescription(`تمت إزالة **${pointsToRemove}** نقطة من نوع **${selectedValue === 'warn' ? 'تحذير' : 'تكت'}** من ${mentionedUser}`);

    await selectMessage.edit({ embeds: [responseEmbed], components: [] });
  });

  collector.on('end', collected => {
    if (collected.size === 0) {
      selectMessage.edit({ content: 'لم يتم اختيار نوع النقاط في الوقت المحدد.', components: [] });
    }
  });
});

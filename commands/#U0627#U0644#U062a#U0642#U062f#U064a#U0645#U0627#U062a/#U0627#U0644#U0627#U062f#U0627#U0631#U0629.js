const { 
  Client, MessageActionRow, MessageSelectMenu, MessageEmbed,
  MessageButton
} = require('discord.js');
const { client, db, settings } = require('../../index');
const { createEmbed } = require('../../function/function/Embed');

client.on('interactionCreate', async interaction => {
  if (!interaction.isModalSubmit()) return;
  if (interaction.customId === 'staffModal') {
    const name = interaction.fields.getTextInputValue('name');
    const age = interaction.fields.getTextInputValue('age');
    const country = interaction.fields.getTextInputValue('country');
    const hours = interaction.fields.getTextInputValue('hours');
    const info = interaction.fields.getTextInputValue('info');
    const embedData = {
      interaction: interaction,
      title: 'تقديم جديد',
      image: settings.ServerInfo.ApplyImage,
      color: settings.لون_الامبيد,
      fields: [
        { name: 'اسم الشخص', value: `\`\`\`${name}\`\`\``, inline: true },
        { name: 'العمر', value: `\`\`\`${age}\`\`\``, inline: true },
        { name: 'البلد', value: `\`\`\`${country}\`\`\``, inline: true },
        { name: 'عدد ساعات التفاعل', value: `\`\`\`${hours}\`\`\``, inline: true },
        { name: 'كيف بيقدر يساعدنا', value: `\`\`\`${info}\`\`\``, inline: true }
      ]
    };
    const embed = createEmbed(embedData);
    const Log = await interaction.guild.channels.cache.get(settings.Apply.staff.Room);
    const acceptButton = new MessageButton()
      .setCustomId('Yes_staff')
      .setLabel('قبول الشخص')
      .setStyle('SUCCESS');
    const rejectButton = new MessageButton()
      .setCustomId('No_staff')
      .setLabel('رفض الشخص')
      .setStyle('DANGER');
    const rejectionSelect = new MessageSelectMenu()
      .setCustomId('staffRejectionReason')
      .setPlaceholder('أو اختر سبب آخر للرفض')
      .addOptions([
        { label: 'تايم أوت', description: 'تم إعطاء تايم أوت لمدة يوم', value: 'timeout' },
        { label: 'بلاك ليست', description: 'تم حظرك من التقديم', value: 'blacklist' }
      ]);
    await Log.send({ 
      content: `${interaction.user}`, 
      embeds: [embed], 
      components: [
        new MessageActionRow().addComponents(acceptButton, rejectButton),
        new MessageActionRow().addComponents(rejectionSelect)
      ]
    });
    await Log.send({ files: [settings.ServerInfo.line] });
    await interaction.reply({ content: `تم ارسال تقديمك بنجاح✔`, ephemeral: true });
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;
  if (interaction.customId === 'Yes_staff') {
    if (!interaction.member.roles.cache.has(settings.Apply.MasoulKbool)) return;
    const Role = await interaction.guild.roles.cache.get(settings.Apply.staff.Role);
    const memberID = interaction.message.content;
    const memberId = memberID.replace(/[<@!>]/g, '');
    const member = await interaction.guild.members.fetch(memberId);
    await member.roles.add(Role.id);
    const natayegChannel = interaction.guild.channels.cache.get(settings.natayegch);
    if (natayegChannel) {
      const embedNatayeg = new MessageEmbed()
        .setColor('GREEN')
        .setTitle('Apply Result')
        .setDescription(`تم قبولك  كـ اداري مبدئي. بسيرفر \nيُرجى منك التوجه إلى <#${settings.testch}>`)
        .setFooter({ text: `والله ولي التوفيق`, iconURL: interaction.user.displayAvatarURL() });
      const buttonRow = new MessageActionRow().addComponents(
        new MessageButton()
          .setCustomId('accepted_hidden')
          .setLabel('تم قبولك')
          .setStyle('SUCCESS')
          .setDisabled(true)
      );
      await natayegChannel.send({ content: `<@!${member.id}>`, embeds: [embedNatayeg], components: [buttonRow] });
      await natayegChannel.send({ files: [settings.ServerInfo.line] });
    }
    await interaction.update({ content: `تم قبول ${member} من قبل ${interaction.user} ✅`, components: [] });
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;
  if (interaction.customId === 'No_staff') {
    if (!interaction.member.roles.cache.has(settings.Apply.MasoulKbool)) return;
    const memberID = interaction.message.content;
    const memberId = memberID.replace(/[<@!>]/g, '');
    const member = await interaction.guild.members.fetch(memberId);
    const natayegChannel = interaction.guild.channels.cache.get(settings.natayegch);
    if (natayegChannel) {
      const embedNatayeg = new MessageEmbed()
        .setColor('RED')
        .setTitle('Apply Result')
        .setDescription(`تم رفضك ، كـ اداري مبدئي بسيرفر \nبسبب عدم توافر الشروط المطلوبة`)
        .setFooter({ text: `حظا اوفر المرة القادمة`, iconURL: interaction.user.displayAvatarURL() });
      const buttonRow = new MessageActionRow().addComponents(
        new MessageButton()
          .setCustomId('rejected_hidden')
          .setLabel('تم رفضك')
          .setStyle('DANGER')
          .setDisabled(true)
      );
      await natayegChannel.send({ content: `<@!${member.id}>`, embeds: [embedNatayeg], components: [buttonRow] });
      await natayegChannel.send({ files: [settings.ServerInfo.line] });
    }
    await interaction.update({ content: `تم رفض ${member} من قبل ${interaction.user} ❌`, components: [] });
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isSelectMenu()) return;
  if (interaction.customId === 'staffRejectionReason') {
    if (!interaction.member.roles.cache.has(settings.Apply.MasoulKbool)) return;
    const selectedValue = interaction.values[0];
    const memberID = interaction.message.content;
    const memberId = memberID.replace(/[<@!>]/g, '');
    const member = await interaction.guild.members.fetch(memberId);
    let title, description, color, buttonLabel;
    if (selectedValue === 'timeout') {
      title = 'Apply Result : تايم أوت';
      description = `تم إعطاء ${member} تايم أوت لمدة يوم.`;
      color = 'ORANGE';
      buttonLabel = 'Timeout';
    } else if (selectedValue === 'blacklist') {
      title = 'Apply Result : بلاك ليست';
      description = `تم حظر ${member} من التقديم بسبب عدم الجدية.`;
      color = 'DARK_RED';
      buttonLabel = 'Blacklist';
      const blacklistRole = interaction.guild.roles.cache.get(settings.blacklist.staff);
      if (blacklistRole) {
        await member.roles.add(blacklistRole.id);
      }
    }
    const natayegChannel = interaction.guild.channels.cache.get(settings.natayegch);
    if (natayegChannel) {
      const embedNatayeg = new MessageEmbed()
        .setColor(color)
        .setTitle(title)
        .setDescription(description)
        .setFooter({ text: `الإجراء من قبل: ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });
      const buttonRow = new MessageActionRow().addComponents(
        new MessageButton()
          .setCustomId('action_hidden')
          .setLabel(buttonLabel)
          .setStyle('DANGER')
          .setDisabled(true)
      );
      await natayegChannel.send({ content: `<@!${member.id}>`, embeds: [embedNatayeg], components: [buttonRow] });
      await natayegChannel.send({ files: [settings.ServerInfo.line] });
    }
    await interaction.update({ content: `تم تنفيذ الإجراء ضد ${member} ❌`, components: [] });
  }
});
